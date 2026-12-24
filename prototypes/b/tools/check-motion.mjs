// Swipes through the page like a thumb on a phone and measures the captured pixels: do the traveller's feet stay on the
// room's floor and at their place in it, do the project panels stay in the monitor's glass, is every room painted, is there
// always exactly one traveller, and does the next one take over where the last one stopped?
// Run: node tools/check-motion.mjs [--root dir] [--keep dir] [--css rules]. Needs Node 22+ and Chrome (CHROME=path), nothing else.
// About a minute. --css adds rules to the page, to prove that a fault is seen: --css '.set .cell { margin-left: 5px }'.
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
const root = resolve(arg('--root') ?? fileURLToPath(new URL('..', import.meta.url))), keep = arg('--keep'), extra = arg('--css') ?? '';
const { STOPS, PIN, HOME, HOLD } = await import(pathToFileURL(join(root, 'tools/route.mjs')));
const { SETS, SW, SH, TX, FY, GLASS, WALL } = await import(pathToFileURL(join(root, 'tools/sets.mjs')));
// LIMIT: CSS px. BARE: share of a room, for sampling at moving edges.
const PHONES = [[360, 640, 3], [390, 664, 3], [412, 732, 2.625]], LIMIT = 2, BARE = .1, BAR = 56, THROTTLE = 6;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const MARKERS = `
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
  const child = spawn(process.env.CHROME ?? 'google-chrome', ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${dir}`, '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', `--force-device-scale-factor=${dpr}`, `--window-size=${w},${h}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = new WebSocket(await new Promise((ok, no) => { let s = ''; child.stderr.on('data', d => { const m = (s += d).match(/ws:\/\/\S+/); if (m) ok(m[0]); }); child.on('exit', () => no(new Error('Chrome did not start: ' + s))); }));
  await new Promise(r => ws.onopen = r);
  let id = 0, session; const wait = new Map(), on = {};
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id) { const [ok, no] = wait.get(m.id); wait.delete(m.id); m.error ? no(new Error(m.error.message)) : ok(m.result); } else on[m.method]?.(m.params); };
  const cdp = (method, params = {}) => new Promise((ok, no) => { wait.set(++id, [ok, no]); ws.send(JSON.stringify({ id, method, params, sessionId: session })); });
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' });
  session = (await cdp('Target.attachToTarget', { targetId, flatten: true })).sessionId;
  const size = height => cdp('Emulation.setDeviceMetricsOverride', { width: w, height, deviceScaleFactor: 0, mobile: true, screenWidth: w, screenHeight: h });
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
/* ---------- what the page should show at a scroll position ---------- */
/** Where a stop begins and ends, as scroll positions. */
const holdArt = v => STOPS.reduce((n, s) => n + (s.hold && v > s.y ? s.hold : 0), 0);
const span = (s, g) => s.id === 'home' ? [g.pin - HOME.in / 100 * g.h, g.pin + g.hold + HOME.out / 100 * g.h] : [s.y - s.a, s.y + s.b].map(v => g.track + v * g.px - g.h / 2 + (v > PIN ? g.hold : 0) + holdArt(v) * g.px);
/** The middle line's way down the track, in art pixels; it rests while the page holds (at home and at a stop with a hold). */
const middle = (g, y) => {
  const q = y - g.pin;
  if (q < 0) return PIN + q / g.px;
  if (q < g.hold) return PIN;
  let v = PIN + (q - g.hold) / g.px;
  for (const s of STOPS) if (s.hold && v > s.y) v = s.y + Math.max(0, v - s.y - s.hold);
  return v;
};
/** The film's frame at a scroll position. At home some frames pass before the zoom, the rest after it. */
function frameAt(s, g, y) {
  const set = SETS[s.id], [a, b] = span(s, g), q = Math.min(1, Math.max(0, (y - a) / (b - a)));
  if (!set.before) return Math.min(set.n, Math.max(0, (middle(g, y) - (s.y - s.a)) / (s.a + s.b) * set.n));
  const all = HOME.in + HOLD + HOME.out, a1 = HOME.in / all, b1 = 1 - HOME.out / all;
  return q < a1 ? q / a1 * set.before : q < b1 ? set.before : set.n - (1 - q) / (1 - b1) * (set.n - set.before);
}
const stepsIn = (play, u) => { let k = 0; while (k + 1 < play.length && play[k + 1][0] <= u) k++; const p = play[k], n = play[k + 1]; return n ? p[1] + (n[1] - p[1]) * (u - p[0]) / (n[0] - p[0]) : p[1]; };
const dimmed = ([r, g, b]) => [r, g, b].map((v, i) => .8 * (.9 * v + .1 * (.213 * r + .715 * g + .072 * b))); // --set-dim
/** Spots in a set with one plain colour all around, frame by frame: colour or nothing. */
const spots = Object.fromEntries(STOPS.map(({ id }) => {
  const set = SETS[id], wall = set.wall ?? (set.names && WALL), grid = [], films = Array.from({ length: set.n }, (_, f) => set.draw(f).d);
  for (let y = 6; y < FY - 3; y += 4) for (let x = 4; x < SW - 3; x += 5) {
    if (id === 'home' && x > GLASS.x - 5 && x < GLASS.x + GLASS.w + 5 && y > GLASS.y - 5 && y < GLASS.y + GLASS.h + 5) continue;
    if (wall && x > wall.x - 3 && x < wall.x + wall.w + 3 && y > wall.y - 3 && y < wall.y + wall.h + 3) continue;
    if (set.logo && Math.abs(x - set.logo.x - 7) < 11 && Math.abs(y - set.logo.y - 7) < 11) continue;
    const colours = films.map(d => { const c = d[y * SW + x]; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (d[(y + j) * SW + x + i] !== c) return null; return c; });
    if (colours.some(Boolean)) grid.push({ x, y, colours });
  }
  return [id, grid];
}));
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));

/** What one frame shows, in CSS pixels. `g`: the page's geometry at this height; `y`: the frame's scroll position;
 *  `from`, `to`: the scroll positions around it, as the animations may be a frame behind the scrolling. */
function measure(m, g, y, from, to, moving, other = g) {
  const k = g.w / m.w, feet = patches(m, IS.cyan, 3), floors = patches(m, IS.magenta, Math.round(8 / k)), out = {};
  const people = []; // the chair can split one marker in two
  for (const p of feet) { const q = people.find(q => Math.hypot(p[0] - q[0], p[1] - q[1]) * k < 24); if (q) { q[0] = Math.min(q[0], p[0]); q[2] = Math.max(q[2], p[2]); q[3] = Math.max(q[3], p[3]); } else people.push([...p]); }
  out.travellers = people.length; out.at = people.map(p => [(p[0] + p[2]) / 2 * k, p[3] * k]);
  // the glass: the red frame's inner edges, on the line through its middle
  let view = null;
  const red = patches(m, IS.red, 1).filter(p => p[3] - p[1] > 12 && p[2] - p[0] > 12)[0];
  if (red) {
    const my = Math.round((red[1] + red[3]) / 2), mx = Math.round((red[0] + red[2]) / 2);
    const across = runs(m.w, x => IS.red(...m.at(x, my)), 1), down = runs(m.h, i => IS.red(...m.at(mx, i)), 1);
    if (across.length === 2 && down.length === 2) {
      const L = across[0][1], R = across[1][0], T = down[0][1], B = down[1][0], W = R - L, H = B - T, fig = W * k / GLASS.w;
      const blue = runs(m.w, x => IS.blue(...m.at(x, my)), 1)[0], orange = runs(m.w, x => IS.orange(...m.at(x, my)), 1).at(-1), top = runs(m.h, i => i >= T - 1 && i <= B && IS.yellow(...m.at(mx, i)), 1);
      view = { fig, left: L * k - GLASS.x * fig, top: T * k - GLASS.y * fig };
      out.zoomed = W * k > g.w * .4; out.glass = [];
      if (blue && orange) out.glass.push((blue[0] - L) * k, (blue[1] - L - W * .1) * k, (orange[0] - R + W * .1) * k, (orange[1] - R) * k); else if (W * k > 40 && !top.some(t => t[0] <= my + 4 && t[1] >= my - 4)) out.lost = true;
      // up and down only while a panel rests, not while the next one comes
      const at = (y - g.pin) / g.h, move = (g.hold / g.h - 1.84) / 2, rest = [0, 1, 2].some(i => { const a = .5 + i * (.28 + move); return at > (i ? a + .03 : -.1) && at < (i < 2 ? a + .25 : 9); });
      if (rest && top.length) out.glass.push((top[0][1] - T - H * .1) * k);
    }
  }
  // the feet on the floor of the picture they stand in
  for (const f of floors) {
    const d = (f[1] * k - g.h / 2) / g.px, s = STOPS.find(s => Math.abs(s.y - middle(g, y) - d) < 60);
    if (!s || !HOME) continue;
    if (f[1] * k <= g.head || [g, other].some(g => { const [a, b] = span(s, g), edge = (b - a) * (s.id === 'home' ? .01 : .08); return y < a + edge || y > b - edge; })) continue;
    const own = people.filter(c => c[0] > f[0] - 8 && c[2] < f[2] + 8).sort((p, q) => Math.abs(p[3] - f[1]) - Math.abs(q[3] - f[1]))[0];
    out.stop = s.id; if (!own) continue;
    out.feet = (own[3] - f[1]) * k;
    // sideways: anywhere the traveller may be between the scroll positions around this frame
    const still = s.id !== 'home' || from > g.pin + g.hold || to < g.pin;
    if (moving || !still) continue;
    const u = [frameAt(s, g, from), frameAt(s, g, to)], xs = [...u, ...SETS[s.id].play.map(p => p[0]).filter(p => p > u[0] && p < u[1])].map(v => g.left[s.id] + (TX + stepsIn(SETS[s.id].play, v)) * g.fig);
    const x = (own[0] + own[2]) / 2 * k; out.side = x < Math.min(...xs) ? x - Math.min(...xs) : x > Math.max(...xs) ? x - Math.max(...xs) : 0;
  }
  // every room painted: plain spots of the film that show another colour, as a share of those in view
  const holds = HOME && to > g.pin - 2 && from < g.pin + g.hold + 2; // the home room is then in front of the other rooms
  if (!moving && HOME) for (const s of STOPS) {
    if (holds && s.id !== 'home') continue;
    const v = holds ? view : { fig: g.fig, left: g.left[s.id], top: g.h / 2 + (s.y - middle(g, y)) * g.px - FY * g.fig };
    if (!v || v.top > g.h || v.top + SH * v.fig < g.head) continue;
    const n = SETS[s.id].n, f0 = Math.max(0, Math.floor(frameAt(s, g, from)) - 1), f1 = Math.min(n - 1, Math.floor(frameAt(s, g, to)) + 1); let all = 0, off = 0;
    for (const p of spots[s.id]) {
      const c = p.colours[f0], X = v.left + (p.x + .5) * v.fig, Y = v.top + (p.y + .5) * v.fig;
      if (!c || X < 2 || X > g.w - 2 || Y < g.head + 2 || Y > g.h - 2 || p.colours.slice(f0, f1 + 1).some(q => q !== c)) continue;
      if (out.at.some(([a, b]) => Math.abs(a - X) < 40 * v.fig && Y > b - 72 * v.fig && Y < b + 6 * v.fig)) continue;
      const seen = m.at(Math.min(m.w - 1, Math.floor(X / k)), Math.min(m.h - 1, Math.floor(Y / k))), want = rgb(c); all++;
      if (![want, dimmed(want)].some(w => w.every((q, i) => Math.abs(q - seen[i]) < 26))) off++;
    }
    if (all >= 12 && off / all >= (out.bare ?? 0)) { out.bare = off / all; out.room = s.id; }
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
  const { cdp, on, evaluate, size, close } = await chrome(w, h, dpr), frames = [], passes = []; const phase = name => passes.push([Date.now() / 1000, name]);
  try {
    const loaded = new Promise(r => on['Page.loadEventFired'] = r);
    await cdp('Page.navigate', { url }); await loaded;
    await evaluate(`(async () => {
      document.head.append(Object.assign(document.createElement('style'), { textContent: ${JSON.stringify(MARKERS + extra)} }));
      for (const p of document.querySelectorAll('.panel')) if (getComputedStyle(p).position === 'static') p.style.position = 'relative';
      await document.fonts.ready; await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
    })()`);
    /** Waits until the page has laid out and shown this height, then reads its geometry. */
    const settle = height => evaluate(`(async () => { const t = performance.now(); while (innerHeight !== ${height} && performance.now() - t < 2000) await new Promise(requestAnimationFrame); for (let i = 0; i < 3; i++) await new Promise(requestAnimationFrame); })()`);
    const geometry = async height => {
      await size(height); await settle(height);
      const g = await evaluate(`(() => {
        const len = v => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;width:calc(1000*' + v + ')'; document.querySelector('.world').append(e); const n = parseFloat(getComputedStyle(e).width) / 1000; e.remove(); return n; };
        const px = len('var(--px)'), fig = len('var(--fig)'), left = Object.fromEntries([...document.querySelectorAll('.set')].map(s => [s.classList[1].slice(4), s.getBoundingClientRect().left]));
        left.home = len('var(--trail-x)') + STOP_K * len('var(--sway)') - ${TX} * fig;
        return { w: innerWidth, h: innerHeight, px, fig, left, hold: len('var(--hold)'), head: len('var(--head)'), track: document.querySelector('.track').getBoundingClientRect().top + scrollY, card: document.querySelector('.contact .board').getBoundingClientRect().top + scrollY, end: document.documentElement.scrollHeight - innerHeight };
      })()`.replace('STOP_K', STOPS.find(s => s.id === 'home').x));
      g.pin = g.track + PIN * g.px - g.h / 2; return g;
    };
    const low = await geometry(h - BAR), g = await geometry(h);
    // standing still, just before and after each change from a stop to a way: the next traveller takes over where the last one
    // was, so the change moves the feet no further than the scrolling on either side of it does
    const changes = [];
    if (HOME) for (const s of STOPS) for (const [i, at] of span(s, g).entries()) {
      if (at > g.end - 2) continue;
      const seen = [];
      for (const y of [-3, -1, 1, 3].map(d => Math.max(0, Math.floor(at) + d))) { await evaluate(`scrollTo(0, ${y}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))`); seen.push(measure(png(Buffer.from((await cdp('Page.captureScreenshot', { format: 'png' })).data, 'base64')), g, y, y, y, true).at); }
const gap = (a, b) => a.length === 1 && b.length === 1 ? Math.hypot(a[0][0] - b[0][0], a[0][1] - b[0][1]) : 99, [p, q, r, t] = seen;
      changes.push({ name: `${s.id} ${i ? 'out' : 'in'}`, seen, off: Math.max(0, gap(q, r) - Math.max(gap(p, q), gap(r, t))) });
    }
    await evaluate('scrollTo(0, 0)');
    await cdp('Emulation.setCPUThrottlingRate', { rate: THROTTLE });
    on['Page.screencastFrame'] = f => { cdp('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); frames.push({ t: f.metadata.timestamp, y: f.metadata.scrollOffsetY, data: f.data }); };
    const cast = () => cdp('Page.startScreencast', { format: 'png', maxWidth: w, maxHeight: h, everyNthFrame: 1 });
    await cast();
    const y = () => evaluate('scrollY'), end = g.end - 4;
    const go = async (name, dir, by, ms, rest, budget) => {
      phase(name); const t = performance.now();
      for (;;) {
        await swipe(cdp, dir > 0 ? h * .8 : h * .25, -dir * by * h, ms); await sleep(rest);
        const at = await y(); if (dir > 0 ? at >= end : at <= 2) break;
        if (performance.now() - t > budget) { phase(''); await evaluate(`scrollTo(0, ${dir > 0 ? end + 9 : 0})`); await sleep(200); return false; }
      }
      return true;
    };
    const done = [await go('fast down', 1, .5, 70, 220, 9e3), await go('fast up', -1, .5, 70, 220, 9e3), await go('slow down', 1, .55, 380, 30, 13e3), await go('slow up', -1, .55, 380, 30, 13e3)];
    // the address bar: 56px come and go in the middle of each stop, while a thumb is moving
    // while the height changes only what touches is measured, as the frames on both sides belong to different layouts
    for (const s of STOPS) {
      phase(''); // the jump to the next stop is not a movement anyone makes with a thumb
      await evaluate(`scrollTo(0, ${g.track + s.y * g.px - h / 2 + (s.y > PIN ? g.hold : 0)}); new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 150))))`);
      for (const height of [h - BAR, h]) { phase('bar moves'); await size(height); await settle(height); await sleep(120); phase('address bar'); await swipe(cdp, h * .5, height < h ? -30 : 30, 90); await sleep(120); }
    }
    phase(''); await cdp('Page.stopScreencast');
    for (const f of frames) f.pass = passes.findLast(p => p[0] <= f.t)?.[1] ?? '';
    const seen = frames.flatMap((f, i) => {
      if (!f.pass) return [];
      const m = png(Buffer.from(f.data, 'base64')), near = frames.slice(Math.max(0, i - 2), i + 3).filter(n => n.pass === f.pass).map(n => n.y), geo = Math.abs(m.h * w / m.w - h) < BAR / 2 ? g : low;
      return { i, pass: f.pass, y: f.y, geo, ...measure(m, geo, f.y, Math.min(...near), Math.max(...near), f.pass === 'bar moves', f.pass !== 'bar moves' || geo === low ? g : low) };
    });
    // nobody in sight is right only in the zoom, or when the last floor is behind the contact card
    const hidden = f => f.pass === 'bar moves' || f.zoomed || f.geo.track + STOPS.at(-1).y * f.geo.px + f.geo.hold > f.geo.card - 4 && f.y > span(STOPS.at(-1), f.geo)[0];
    for (const f of seen) f.why = [Math.abs(f.feet ?? 0) > LIMIT && 'feet', Math.abs(f.side ?? 0) > LIMIT && 'side', (f.lost || f.glass?.some(e => Math.abs(e) > LIMIT)) && 'panel', f.bare > BARE && 'unpainted', (f.travellers > 1 && f.pass !== 'bar moves' || !f.travellers && !hidden(f)) && 'travellers'].filter(Boolean);
    const bad = seen.filter(f => f.why.length);
    if (keep) { mkdirSync(keep, { recursive: true }); for (const f of [...bad.slice(0, 40), ...seen.filter(f => f.pass === 'slow down').slice(-2)]) writeFileSync(join(keep, `${w}-${f.i}-${f.why.join('-')}.png`), Buffer.from(frames[f.i].data, 'base64')); writeFileSync(join(keep, `${w}.json`), JSON.stringify({ g, seen, bad, changes })); }
    return { name: `${w}x${h}@${dpr}`, seen, bad, done, changes };
  } finally { await close(); }
}

// one thread per phone, so that reading one phone's pixels never holds up another one's thumb
if (!isMainThread) { parentPort.postMessage(await phone(workerData)); server.close(); process.exit(); }
server.close();
// two at a time, so they do not slow each other down
const results = [], queue = PHONES.filter(p => !arg('--only') || arg('--only').split(',').includes(String(p[0]))).entries();
const next = async () => { for (const [i, p] of queue) results[i] = await new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: p, argv: process.argv.slice(2) }).once('message', ok).once('error', no)); };
await Promise.all([next(), next()]);
// per pass: the worst value, and in brackets how many frames are over the limit
const worst = l => l.length ? Math.max(...l.map(Math.abs)).toFixed(1) : '–';
let fail = false;
for (const r of results) {
  console.log(`\n${r.name}  ${r.seen.length} frames${r.done.includes(false) ? ' (some passes cut short)' : ''}`);
  for (const p of [...new Set(r.seen.map(f => f.pass))]) {
    const all = r.seen.filter(f => f.pass === p), of = key => all.filter(f => f[key] !== undefined), n = why => all.filter(f => f.why.includes(why)).length;
    const cell = (name, l, why, unit = 'px') => `${name} ${worst(l)}${l.length ? unit : ''} (${n(why)})`;
    console.log('  ' + [p.padEnd(11), cell('feet', of('feet').map(f => f.feet), 'feet'), cell('sideways', of('side').map(f => f.side), 'side'), cell('panel', of('glass').flatMap(f => f.glass), 'panel'), cell('unpainted', of('bare').map(f => f.bare * 100), 'unpainted', '%'), `travellers ≠ 1 (${n('travellers')})`, `${all.length} frames`].join(' | '));
  }
  const apart = r.changes.filter(c => c.off > LIMIT);
  console.log(`  hand-overs  worst ${worst(r.changes.map(c => c.off))}px in ${r.changes.length}${apart.length ? ', apart: ' + apart.map(c => c.name).join(', ') : ''}`);
  if (apart.length) fail = true;
  const stops = STOPS.filter(s => !r.seen.some(f => f.stop === s.id && f.feet !== undefined)).map(s => s.id), noGlass = r.seen.filter(f => f.zoomed).length < 5;
  if (stops.length || noGlass) { console.log('  NOT SEEN:', [...stops, ...noGlass ? ['the zoom'] : []].join(', ')); fail = true; }
  if (r.bad.length) fail = true;
}
console.log(fail ? '\nFAIL' : '\nPASS');
process.exitCode = fail ? 1 : 0;
