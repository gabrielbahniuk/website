// Swipes through the page like a thumb on a phone and measures the captured pixels: do the traveller's feet stay on the
// room's floor, do the project panels stay in the monitor's glass, is there always exactly one traveller?
// Run: node tools/check-motion.mjs [--root dir] [--keep dir]. Needs Node 22+ and Chrome (CHROME=path), nothing else. About a minute.
//
// getBoundingClientRect cannot see it when the compositor scrolls ahead of the animations, so the tool paints markers into the
// page (never shipped) and reads them back from the frames Chrome really showed: cyan at the feet, magenta at the floor,
// red around the glass, coloured edges on each panel. What an emulator cannot show: Chrome's real address bar.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { inflateSync } from 'node:zlib';

const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const root = resolve(arg('--root') ?? fileURLToPath(new URL('..', import.meta.url))), keep = arg('--keep');
const { STOPS, PIN, HOME } = await import(pathToFileURL(join(root, 'tools/route.mjs')));
const PHONES = [[360, 640, 3], [390, 664, 3], [412, 732, 2.625]], LIMIT = 2, BAR = 56, THROTTLE = 6;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const MARKERS = `
.set, .film { filter: none !important; }
.set::before { content: ""; position: absolute; z-index: 5; inset: calc(var(--fy) * var(--fig)) 0 auto; height: calc(4 * var(--fig)); background: #f0f; }
.cell::after { content: ""; position: absolute; z-index: 6; left: calc((var(--gx) - 2) * var(--fig)); top: calc((var(--gy) - 4) * var(--fig)); width: calc(4 * var(--fig)); height: calc(4 * var(--fig)); background: #0ff; }
.set-home::after { content: ""; position: absolute; z-index: 5; left: calc(var(--glass-x) * var(--fig)); top: calc(var(--glass-y) * var(--fig)); width: calc(var(--glass-w) * var(--fig)); height: calc(var(--glass-h) * var(--fig)); box-shadow: 0 0 0 calc(1.5 * var(--fig)) #f00; pointer-events: none; }
.panel::after { content: ""; position: absolute; z-index: 5; inset: 0; background: linear-gradient(#ff0 0 10%, #0000 0), linear-gradient(90deg, #00f 0 10%, #0f0 0 90%, #f80 0); }
.start { visibility: hidden; }`;

/* ---------- a page to look at ---------- */
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const server = createServer((q, r) => {
  const f = join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !existsSync(f)) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = `http://127.0.0.1:${server.address().port}/`;

async function chrome(w, h, dpr) {
  const dir = mkdtempSync(join(tmpdir(), 'check-motion-'));
  const child = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', `--window-size=${w},${h}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = new WebSocket(await new Promise((ok, no) => { let s = ''; child.stderr.on('data', d => { const m = (s += d).match(/ws:\/\/\S+/); if (m) ok(m[0]); }); child.on('exit', () => no(new Error('Chrome did not start: ' + s))); }));
  await new Promise(r => ws.onopen = r);
  let id = 0, session; const wait = new Map(), on = {};
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = wait.get(m.id); wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } else on[m.method]?.(m.params); };
  const cdp = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId: session })); });
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  session = (await cdp('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  const size = height => cdp('Emulation.setDeviceMetricsOverride', { width: w, height, deviceScaleFactor: dpr, mobile: true, screenWidth: w, screenHeight: h });
  await size(h);
  await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });
  await cdp('Page.enable'); await cdp('Runtime.enable');
  const evaluate = async x => (await cdp('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true })).result.value;
  const close = async () => { ws.close(); const gone = new Promise(r => child.on('exit', r)); child.kill(); await gone; rmSync(dir, { recursive: true, force: true, maxRetries: 5 }); };
  return { cdp, on, evaluate, size, close };
}

/* ---------- pixels ---------- */
function png(buf) {
  let p = 8, w, h, bpp; const parts = [];
  while (p < buf.length) {
    const n = buf.readUInt32BE(p), t = buf.toString('latin1', p + 4, p + 8), d = buf.subarray(p + 8, p + 8 + n); p += n + 12;
    if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); bpp = d[9] === 6 ? 4 : 3; } else if (t === 'IDAT') parts.push(d);
  }
  const raw = inflateSync(Buffer.concat(parts)), line = w * bpp, px = Buffer.alloc(line * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (line + 1)], s = y * (line + 1) + 1, o = y * line;
    for (let i = 0; i < line; i++) {
      const a = i < bpp ? 0 : px[o + i - bpp], b = y ? px[o + i - line] : 0, c = y && i >= bpp ? px[o + i - line - bpp] : 0;
      let v = 0; if (f === 1) v = a; else if (f === 2) v = b; else if (f === 3) v = (a + b) >> 1; else if (f === 4) { const q = a + b - c, x = Math.abs(q - a), z = Math.abs(q - b), k = Math.abs(q - c); v = x <= z && x <= k ? a : z <= k ? b : c; }
      px[o + i] = raw[s + i] + v;
    }
  }
  return { w, h, at: (x, y) => { const i = (y * w + x) * bpp; return [px[i], px[i + 1], px[i + 2]]; } };
}
const IS = { cyan: (r, g, b) => r < 40 && g > 225 && b > 225, magenta: (r, g, b) => r > 190 && g < 90 && b > 190, red: (r, g, b) => r > 190 && g < 60 && b < 60, yellow: (r, g, b) => r > 190 && g > 190 && b < 80, blue: (r, g, b) => r < 60 && g < 60 && b > 190, orange: (r, g, b) => r > 190 && g > 90 && g < 170 && b < 70 };
const runs = (n, test, min = 2) => { const out = []; let s = -1; for (let i = 0; i <= n; i++) { const t = i < n && test(i); if (t && s < 0) s = i; if (!t && s >= 0) { if (i - s >= min) out.push([s, i]); s = -1; } } return out; };
/** Joined patches of one colour, as [left, top, right, bottom]. */
function patches(m, colour, min) {
  const open = [], done = [];
  for (let y = 0; y < m.h; y++) for (const [a, b] of runs(m.w, x => colour(...m.at(x, y)), min)) {
    const hit = open.find(p => p[3] >= y - 1 && a < p[2] && b > p[0]);
    if (hit) { hit[0] = Math.min(hit[0], a); hit[2] = Math.max(hit[2], b); hit[3] = y + 1; } else { const p = [a, y, b, y + 1]; open.push(p); done.push(p); }
  }
  return done.filter(p => p[3] - p[1] >= 2);
}
/** What one frame shows, in CSS pixels. `g` is the page's geometry; `y` the scroll position of the frame. */
function measure(m, g, y, resized) {
  const k = g.w / m.w, h = m.h * k, feet = patches(m, IS.cyan, 3), floors = patches(m, IS.magenta, Math.round(8 / k)), out = { travellers: feet.filter((p, i) => !feet.slice(0, i).some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) * k < 24)).length }; // the chair can split one marker in two
  for (const f of floors) {
    const d = (f[1] * k - h / 2) / g.px, s = STOPS.find(s => Math.abs((s.y - (y + h / 2 - g.track) / g.px) - d) < 60 || Math.abs((s.y - (y - g.hold + h / 2 - g.track) / g.px) - d) < 60);
    if (!s) continue;
    // at home the way in and out is measured in svh
    const { a, b } = s.id === 'home' && HOME ? { a: HOME.in / 100 * g.h / g.px + s.y - PIN, b: HOME.out / 100 * g.h / g.px + PIN - s.y } : s;
    if (f[1] * k <= g.head || d > a * .85 || d < -b * .85) continue;
    const own = feet.filter(c => c[0] > f[0] - 8 && c[2] < f[2] + 8).map(c => (c[3] - f[1]) * k).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
    out.stop = s.id; if (own !== undefined) out.feet = own;
  }
  // the glass: the red frame's inner edges, on the line through its middle
  const red = patches(m, IS.red, 1).filter(p => p[3] - p[1] > 12 && p[2] - p[0] > 12)[0];
  if (red) {
    const my = Math.round((red[1] + red[3]) / 2), mx = Math.round((red[0] + red[2]) / 2);
    const across = runs(m.w, x => IS.red(...m.at(x, my)), 1), down = runs(m.h, i => IS.red(...m.at(mx, i)), 1);
    if (across.length === 2 && down.length === 2) {
      const L = across[0][1], R = across[1][0], T = down[0][1], B = down[1][0], W = R - L, H = B - T;
      const blue = runs(m.w, x => IS.blue(...m.at(x, my)), 1)[0], orange = runs(m.w, x => IS.orange(...m.at(x, my)), 1).at(-1), top = runs(m.h, i => i >= T - 1 && i <= B && IS.yellow(...m.at(mx, i)), 1);
      out.zoomed = W * k > g.w * .4; out.glass = [];
      if (blue && orange) out.glass.push((blue[0] - L) * k, (blue[1] - L - W * .1) * k, (orange[0] - R + W * .1) * k, (orange[1] - R) * k); else if (W * k > 40 && !top.some(t => t[0] <= my && t[1] >= my)) out.lost = true;
      // up and down only while a panel rests, not while the next one comes
      const at = (y + (resized ? (h - g.h) / 2 : 0) - g.pin) / g.h, move = (g.hold / g.h - 1.84) / 2, rest = [0, 1, 2].some(i => { const a = .5 + i * (.28 + move); return at > (i ? a + .03 : -.1) && at < (i < 2 ? a + .25 : 9); });
      if (rest && top.length) out.glass.push((top[0][1] - T - H * .1) * k);
    }
  }
  return out;
}

/* ---------- a thumb ---------- */
const swipe = async (cdp, from, by, ms) => {
  const x = 40, t0 = performance.now(), point = y => [{ x, y: Math.round(y) }]; let q = 0;
  await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: point(from) });
  while (q < 1) { await sleep(12); q = Math.min(1, (performance.now() - t0) / ms); await cdp('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: point(from + by * q) }); }
  await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
};

async function phone([w, h, dpr]) {
  const { cdp, on, evaluate, size, close } = await chrome(w, h, dpr), frames = []; let pass = '';
  try {
    const loaded = new Promise(r => on['Page.loadEventFired'] = r);
    await cdp('Page.navigate', { url }); await loaded;
    const g = await evaluate(`(async () => {
      document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(MARKERS)} }));
      for (const p of document.querySelectorAll('.panel')) if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
      await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
      const len = v => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;width:calc(1000*' + v + ')'; document.querySelector('.world').append(e); const n = parseFloat(getComputedStyle(e).width) / 1000; e.remove(); return n; };
      return { w: innerWidth, h: innerHeight, px: len('var(--px)'), hold: len('var(--hold)'), head: len('var(--head)'), track: document.querySelector('.track').getBoundingClientRect().top + scrollY, end: document.documentElement.scrollHeight };
    })()`);
    g.pin = g.track + PIN * g.px - g.h / 2;
    await cdp('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
    on['Page.screencastFrame'] = f => { cdp('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); frames.push({ pass, y: f.metadata.scrollOffsetY, data: f.data }); };
    const cast = () => cdp('Page.startScreencast', { format: 'png', maxWidth: w, maxHeight: h, everyNthFrame: 1 });
    await cast();
    const y = () => evaluate('scrollY'), end = g.end - h - 4;
    const go = async (name, dir, by, ms, rest, budget) => {
      pass = name; const t = performance.now();
      for (;;) {
        await swipe(cdp, dir > 0 ? h * .8 : h * .25, -dir * by * h, ms); await sleep(rest);
        const at = await y(); if (dir > 0 ? at >= end : at <= 2) break;
        if (performance.now() - t > budget) { pass = ''; await evaluate(`scrollTo(0, ${dir > 0 ? end + 9 : 0})`); await sleep(200); return false; }
      }
      return true;
    };
    const done = [await go('fast down', 1, .5, 70, 220, 9e3), await go('fast up', -1, .5, 70, 220, 9e3), await go('slow down', 1, .55, 380, 30, 13e3), await go('slow up', -1, .55, 380, 30, 13e3)];
    // the address bar: 56px come and go in the middle of each stop, while a thumb is moving
    for (const s of STOPS) {
      pass = ''; // the jump to the next stop is not a movement anyone makes with a thumb
      await evaluate(`scrollTo(0, ${g.track + s.y * g.px - h / 2 + (s.y > PIN ? g.hold : 0)}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150))))`); pass = 'address bar';
      for (const height of [h - BAR, h]) { await size(height); await sleep(160); await swipe(cdp, h * .5, height < h ? -30 : 30, 90); await sleep(120); }
    }
    await cdp('Page.stopScreencast');
    const seen = frames.flatMap((f, i) => { if (!f.pass) return []; const m = png(Buffer.from(f.data, 'base64')); return { i, pass: f.pass, y: f.y, ...measure(m, g, f.y, f.pass === 'address bar') }; });
    const bad = seen.filter(f => Math.abs(f.feet ?? 0) > LIMIT || f.lost || f.glass?.some(e => Math.abs(e) > LIMIT) || f.travellers > 1 || (!f.travellers && !f.zoomed && f.y < g.track + (STOPS.at(-1).y + 20) * g.px + g.hold - h / 2));
    if (keep) { mkdirSync(keep, { recursive: true }); for (const f of [...bad.slice(0, 40), ...seen.filter(f => f.pass === 'slow down').slice(-2)]) writeFileSync(join(keep, `${w}-${f.i}.png`), Buffer.from(frames[f.i].data, 'base64')); writeFileSync(join(keep, `${w}.json`), JSON.stringify({ g, seen, bad })); }
    return { name: `${w}x${h}@${dpr}`, seen, bad, done };
  } finally { await close(); }
}

// one thread per phone, so that reading one phone's pixels never holds up another one's thumb
if (!isMainThread) { parentPort.postMessage(await phone(workerData)); server.close(); process.exit(); }
server.close();
const results = await Promise.all(PHONES.map(p => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: p, argv: process.argv.slice(2) }).once('message', ok).once('error', no))));
const worst = l => l.length ? Math.max(...l.map(Math.abs)).toFixed(1) : '–', share = (n, all) => `${n}/${all}`;
let fail = false;
for (const r of results) {
  console.log(`\n${r.name}  ${r.seen.length} frames${r.done.includes(false) ? ' (some passes cut short)' : ''}`);
  for (const p of [...new Set(r.seen.map(f => f.pass))]) {
    const all = r.seen.filter(f => f.pass === p), feet = all.filter(f => f.feet !== undefined), glass = all.filter(f => f.glass?.length), panels = all.filter(f => f.lost || f.glass?.length), over = l => l.filter(e => Math.abs(e) > LIMIT).length;
    console.log(`  ${p.padEnd(12)} feet off: worst ${worst(feet.map(f => f.feet))}px, over ${LIMIT}px in ${share(over(feet.map(f => f.feet)), feet.length)} frames | panel off: worst ${worst(glass.flatMap(f => f.glass))}px, over in ${share(panels.filter(f => f.lost || f.glass.some(e => Math.abs(e) > LIMIT)).length, panels.length)} | travellers ≠ 1: ${r.bad.filter(f => f.pass === p && (f.travellers > 1 || !f.travellers)).length}`);
  }
  const stops = STOPS.filter(s => !r.seen.some(f => f.stop === s.id && f.feet !== undefined)).map(s => s.id), noGlass = r.seen.filter(f => f.zoomed).length < 5;
  if (stops.length || noGlass) { console.log('  NOT SEEN:', [...stops, ...noGlass ? ['the zoom'] : []].join(', ')); fail = true; }
  if (r.bad.length) fail = true;
}
console.log(fail ? '\nFAIL' : '\nPASS');
process.exitCode = fail ? 1 : 0;
