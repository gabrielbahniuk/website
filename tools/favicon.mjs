// Draws favicon.svg: the traveller's face under his red beanie, on a 16-pixel grid so browser tabs show it sharp. Run: node tools/favicon.mjs
import { writeFileSync } from 'node:fs';
const colours = { k: '#1a1c3a', c: '#fff3d6', r: '#e2553f', M: '#f07a63', R: '#a93528', y: '#f6d678', s: '#f2c7a5', w: '#ffffff', m: '#a3483c' };
const rows = `
......kkkk......
.....kcccck.....
...kkkcccckkk...
..krrrrrrrrrrk..
.krrMrrMrrMrrRk.
.krrMrrMrrMrrRk.
kMMMMMMMMMMMMMMk
krrrrrrrrrrrrrRk
kRRRRRRRRRRRRRRk
.kyyyyyyyyyyyyk.
.kkkkkksskkkkkk.
.kwwkwkkkkwwkwk.
.kwwkwksskwwkwk.
.kkkkksssskkkkk.
.ksssssmmsssssk.
..kkkkkkkkkkkk..`.trim().split('\n');
const rects = rows.flatMap((row, y) => [...row.matchAll(/([a-z])\1*/gi)].map(({ 0: run, index: x }) => `<path fill="${colours[run[0]]}" d="M${x} ${y}h${run.length}v1h-${run.length}z"/>`));
writeFileSync(new URL('../favicon.svg', import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">${rects.join('')}</svg>\n`);
