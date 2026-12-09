/* MicrobeScope 3D models: a small canvas renderer (shaded spheres and tubes,
   drawn back to front) and simple models for each kind of organism.
   Models are teaching shapes, not to scale between microbes: the scale is
   given in the label. Drag (or use the arrow keys) to turn a model. */
(function (global) {
'use strict';
const TAU = Math.PI * 2;

/* ---------- colour ---------- */
const hex = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mixc = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const css = (c, a) => a == null ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const WHITE = [255, 255, 255], BLACK = [0, 0, 0], BG = [24, 30, 36];

/* ---------- small vector kit ---------- */
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const len = a => Math.hypot(a[0], a[1], a[2]);
const nrm = a => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function basis(d) { d = nrm(d); const t = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; const u = nrm(cross(d, t)); return [d, u, cross(d, u)]; }
function rng(seed) { let r = (seed * 7919) % 233280 || 1; return () => (r = (r * 9301 + 49297) % 233280) / 233280; }
const rdir = r => { const z = r() * 2 - 1, a = r() * TAU, s = Math.sqrt(1 - z * z); return [s * Math.cos(a), z, s * Math.sin(a)]; };

/* ---------- primitives ---------- */
const S = (p, r, c, o) => Object.assign({ t: 's', p, r, c: hex(c) }, o);
const T = (a, b, r, c, o) => Object.assign({ t: 't', a, b, r, c: hex(c) }, o);
/* a flat leaf from base a to tip b; w is its half-width, sideways, in 3D */
const LF = (a, b, w, c) => ({ t: 'l', a, b, w, c: hex(c) });
/* a box: centre p, half-sizes h (x, y, z) */
const BX = (p, h, c, o) => Object.assign({ t: 'b', p, h, c: hex(c) }, o);
/* a cylinder with flat ends, from a to b */
const CY = (a, b, r, c, o) => Object.assign({ t: 'c', a, b, r, c: hex(c) }, o);
/* a tube along a list of points */
const path = (pts, r, c, o) => [Object.assign({ t: 'p', pts, rs: pts.map((p, i) => typeof r === 'function' ? r(i / (pts.length - 1)) : r), c: hex(c) }, o)];
/* a wavy flagellum from p heading along d */
function flagellum(p, d, L, amp, wl, r, c) {
  const [D, U, W] = basis(d), pts = [];
  for (let s = 0; s <= L; s += L / 40) { const a = s / wl * TAU, k = Math.min(1, s / (wl * 0.5)); pts.push(add(add(p, mul(D, s)), add(mul(U, Math.sin(a) * amp * k), mul(W, Math.cos(a) * amp * k)))); }
  return path(pts, r, c);
}
/* points of a geodesic sphere (subdivided icosahedron), unit radius; first 12 are the 5-fold corners */
function geodesic(n) {
  const t = (1 + Math.sqrt(5)) / 2;
  let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(nrm);
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let k = 0; k < n; k++) {
    const cache = {}, mid = (a, b) => { const key = a < b ? a + '_' + b : b + '_' + a; if (cache[key] == null) { V.push(nrm(mul(add(V[a], V[b]), 0.5))); cache[key] = V.length - 1; } return cache[key]; };
    F = F.flatMap(([a, b, c]) => { const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
  }
  return V;
}

/* ---------- models ---------- */
const M = {};
const GRAM = { pos: '#7552B0', neg: '#D2577F', var: '#9C5596' };

M.rods = o => {
  const r = rng(o.seed || 3), P = [], L = o.L || 2.4, W = o.W || 0.7, col = o.col || GRAM[o.gram] || '#A88758';
  const cells = [];
  if (o.arr) {
    // cells end to end: chains of up to four, or pairs
    const U = (o.coccus ? W : L) * 1.03, per = o.arr === 'pair' ? 2 : Math.max(2, Math.min(4, Math.floor(7 / U))), groups = o.arr === 'pair' ? 3 : 2;
    for (let g = 0; g < groups; g++) {
      const d0 = rdir(r), d = nrm([d0[0] + 1.6, d0[1] * 0.35, d0[2] * 0.6]), c = [(r() - 0.5) * 1.6, (g - (groups - 1) / 2) * Math.max(1.5, W * 2.4), (r() - 0.5) * 1.6];
      const st = sub(c, mul(d, (per - 1) / 2 * U));
      for (let k = 0; k < per; k++) cells.push([add(st, mul(d, k * U)), d, true]);
    }
  } else for (let t = 0; t < 200 && cells.length < (o.n || 5); t++) {
    const c = [(r() - 0.5) * 5, (r() - 0.5) * 3.4, (r() - 0.5) * 3], d = rdir(r);
    if (cells.every(q => len(sub(q[0], c)) > L * 0.95)) cells.push([c, d]);
  }
  cells.forEach(([c, d, linked], i) => {
    if (o.coccus) { P.push(S(c, W / 2, col)); if (!linked) P.push(S(add(c, mul(d, W * 0.95)), W / 2, col)); return; }
    const h = (L - W) / 2, a = add(c, mul(d, -h)), b = add(c, mul(d, h));
    P.push(T(a, b, W / 2, col));
    if (linked) return;
    const fc = '#E9E2D2', fr = 0.04, amp = 0.16, wl = 0.9;
    if (o.flag === 'polar') P.push(...flagellum(add(b, mul(d, W * 0.45)), d, L * 1.5, amp, wl, fr, fc));
    if (o.flag === 'tuft') [-0.3, 0, 0.3].forEach(k => { const [, U] = basis(d); P.push(...flagellum(add(b, mul(d, W * 0.45)), nrm(add(d, mul(U, k))), L * 1.3, amp, wl, fr, fc)); });
    if (o.flag === 'peri') for (let k = 0; k < 5; k++) {
      const [, U, V2] = basis(d), a2 = k / 5 * TAU + i, s = (k / 4 - 0.5) * 2 * h, base = add(add(c, mul(d, s)), add(mul(U, Math.cos(a2) * W / 2), mul(V2, Math.sin(a2) * W / 2)));
      P.push(...flagellum(base, nrm(add(add(mul(U, Math.cos(a2)), mul(V2, Math.sin(a2))), mul(d, -0.9))), L * 1.1, amp * 0.8, wl, fr, fc));
    }
  });
  return { prims: P, parts: [['body', o.coccus ? 'Round cells' : 'Rod-shaped cells'], o.arr && ['arr', o.arr === 'pair' ? 'Cells in pairs' : 'Cells joined end to end in chains'], !o.arr && o.flag && ['fla', o.flag === 'peri' ? 'Flagella all over the cell' : o.flag === 'tuft' ? 'Tuft of flagella at one end' : 'One flagellum at one end']].filter(Boolean), colour: o.gram ? 'Coloured as in the Gram stain.' : '' };
};
M.filament = () => {
  const P = [];
  for (let i = 0; i < 18; i++) { const t = i / 17, p = [(t - 0.5) * 7, Math.sin(t * 3) * 0.8, Math.cos(t * 2.4) * 0.8]; P.push(S(p, i === 8 ? 0.27 : 0.22, i === 8 ? '#E4DFA4' : '#3F8A62')); }
  return { prims: P, parts: [['body', 'A chain of green cells'], ['het', 'The larger pale cell (heterocyst) fixes nitrogen']] };
};
M.yeast = o => {
  const r = rng(5), P = [];
  for (let i = 0; i < 5; i++) {
    const c = [(r() - 0.5) * 5, (r() - 0.5) * 3, (r() - 0.5) * 3], d = rdir(r);
    if (P.some(q => q.t === 't' && len(sub(mul(add(q.a, q.b), 0.5), c)) < 2.2)) continue;
    P.push(T(add(c, mul(d, -0.35)), add(c, mul(d, 0.35)), 0.95, o.col || '#E8DDB8'));
    if (i % 2 === 0) P.push(S(add(c, mul(d, 1.55)), 0.5, o.col || '#E8DDB8'));
  }
  return { prims: P, parts: [['body', 'Oval cells'], ['bud', 'Smaller buds growing from the cells']] };
};
M.actino = o => {
  const r = rng(o.seed || 7), P = [], hc = '#8D7BB0', sc = '#D9D1E8';
  const grow = (p, d, n, depth) => {
    const pts = [p]; let q = p, dd = d;
    for (let i = 0; i < n; i++) { dd = nrm(add(dd, mul(rdir(r), 0.35))); q = add(q, mul(dd, 0.45)); pts.push(q); if (depth < 2 && r() < 0.16) grow(q, nrm(add(dd, mul(rdir(r), 1.2))), n - i, depth + 1); }
    P.push(...path(pts, 0.07, hc));
    // spores at the tip: a coiled chain (Streptomyces) or single spores
    if (o.single) P.push(S(add(q, mul(dd, 0.2)), 0.16, sc));
    else { const [D, U, W] = basis(dd); for (let k = 0; k < 9; k++) { const a = k * 0.9; P.push(S(add(add(q, mul(D, 0.12 + k * 0.11)), add(mul(U, Math.cos(a) * 0.22), mul(W, Math.sin(a) * 0.22))), 0.11, sc)); } }
  };
  for (let k = 0; k < 4; k++) grow([0, 0, 0], rdir(r), 8, 0);
  return { prims: P, parts: [['body', 'Thin branching threads'], ['sp', o.single ? 'Single spores on short stalks' : 'Spiral chains of spores']] };
};
/* moulds: threads along the ground and one upright spore stalk */
function ground(P, r, c) {
  for (let k = 0; k < 2; k++) { const pts = []; let x = -2.4, z = (k - 0.5) * 1.2; for (let i = 0; i <= 12; i++) { pts.push([x + i * 0.4, 1.9 + Math.sin(i * 0.7 + k) * 0.08, z + Math.sin(i * 0.5 + k * 2) * 0.3]); } P.push(...path(pts, 0.1, c)); }
}
M.mould = o => {
  const r = rng(o.seed || 9), P = [], hy = o.hy || '#D6CFB2', sc = o.spore || '#4E9F62';
  if (o.kind !== 'rhizoc' && o.kind !== 'sclero') ground(P, r, hy);
  const ball = (p, rad, n, c, rr) => { for (let i = 0; i < n; i++) P.push(S(add(p, mul(rdir(r), rad * Math.sqrt(r()))), rr, c)); };
  const kind = o.kind;
  if (kind === 'tricho') {
    P.push(T([0, 1.9, 0], [0, -1.6, 0], 0.1, hy));
    [[-1.2, 1], [-0.4, -1], [0.4, 1], [1.0, -1]].forEach(([y, s], i) => {
      const a = i * 1.7, dir = [Math.cos(a) * s, -0.55, Math.sin(a) * s], tip = add([0, y, 0], mul(nrm(dir), 0.9));
      P.push(T([0, y, 0], tip, 0.09, hy)); ball(add(tip, mul(nrm(dir), 0.3)), 0.2, 9, sc, 0.17);
    });
    ball([0, -1.9, 0], 0.22, 10, sc, 0.17);
    return { prims: P, parts: [['body', 'Branching spore stalk'], ['sp', 'Balls of green spores at the branch tips']] };
  }
  if (kind === 'asper') {
    P.push(T([0, 1.9, 0], [0, -0.5, 0], 0.14, hy)); P.push(S([0, -0.95, 0], 0.55, hy));
    geodesic(1).filter(p => p[1] < 0.2).forEach(d => { for (let k = 0; k < 6; k++) P.push(S(add([0, -0.95, 0], mul(d, 0.68 + k * 0.22)), 0.11, sc)); });
    return { prims: P, parts: [['body', 'Stalk ending in a round swelling'], ['sp', 'Chains of spores all around it']] };
  }
  if (kind === 'penic') {
    P.push(T([0, 1.9, 0], [0, -0.5, 0], 0.1, hy));
    [-0.5, -0.17, 0.17, 0.5].forEach((dx, i) => { const t = [dx * 1.3, -1.1, (i % 2 - 0.5) * 0.4]; P.push(T([0, -0.5, 0], t, 0.09, hy)); for (let k = 0; k < 7; k++) P.push(S(add(t, [dx * 0.08 * k, -0.2 - k * 0.2, 0]), 0.1, sc)); });
    return { prims: P, parts: [['body', 'Stalk branching like a small brush'], ['sp', 'Chains of spores']] };
  }
  if (kind === 'columns') {
    P.push(T([0, 1.9, 0], [0, -0.2, 0], 0.11, hy));
    for (let i = 0; i < 9; i++) { const x = (i % 3 - 1) * 0.2, z = (Math.floor(i / 3) - 1) * 0.2; for (let k = 0; k < 7; k++) P.push(T([x, -0.3 - k * 0.24, z], [x, -0.42 - k * 0.24, z], 0.085, sc)); }
    return { prims: P, parts: [['body', 'Short stalk'], ['sp', 'Columns of rod-shaped spores']] };
  }
  if (kind === 'fusarium') {
    P.push(T([0, 1.9, 0], [0, 0.3, 0], 0.09, hy));
    for (let i = 0; i < 6; i++) {
      const c = [(r() - 0.5) * 3.6, (r() - 0.5) * 2.2 - 0.6, (r() - 0.5) * 2], [D, U] = basis(rdir(r)), pts = [];
      for (let k = 0; k <= 10; k++) { const t = k / 10 - 0.5; pts.push(add(c, add(mul(D, t * 1.9), mul(U, -t * t * 1.3)))); }
      P.push(...path(pts, i => 0.09 + 0.07 * Math.sin(Math.PI * i), sc));
    }
    for (let i = 0; i < 8; i++) { const c = [(r() - 0.5) * 4, (r() - 0.5) * 2.4 - 0.4, (r() - 0.5) * 2], d = rdir(r); P.push(T(add(c, mul(d, -0.12)), add(c, mul(d, 0.12)), 0.1, sc)); }
    return { prims: P, parts: [['body', 'Threads'], ['sp', 'Curved, canoe-shaped spores']] };
  }
  if (kind === 'rust' || kind === 'smut') {
    const c = kind === 'rust' ? '#D9892B' : '#4A3A2C';
    for (let i = 0; i < 6; i++) {
      const p = [(i % 3 - 1) * 1.5, (Math.floor(i / 3) - 0.5) * 1.6, (r() - 0.5) * 1.2];
      P.push(S(p, 0.6, c)); geodesic(1).forEach(d => P.push(S(add(p, mul(d, 0.62)), 0.05, kind === 'rust' ? '#F2C27A' : '#2E241B')));
    }
    return { prims: P, parts: [['sp', kind === 'rust' ? 'Round spores covered in fine spines' : 'Round, dark, warty spores']] };
  }
  if (kind === 'dema' || kind === 'cerco') {
    const dark = kind === 'dema', c = dark ? '#6B4F32' : '#E3DBC2', c2 = dark ? '#4C3622' : '#C9BE9C';
    for (let i = 0; i < 5; i++) {
      const p0 = [(r() - 0.5) * 3, (r() - 0.5) * 2.6, (r() - 0.5) * 2], d = rdir(r), n = dark ? 6 : 9;
      for (let k = 0; k < n; k++) { const w = dark ? 0.32 * Math.sin(Math.PI * (k + 0.6) / (n + 0.4)) + 0.06 : 0.09; P.push(T(add(p0, mul(d, k * (dark ? 0.3 : 0.36))), add(p0, mul(d, k * (dark ? 0.3 : 0.36) + 0.16)), w, k % 2 ? c : c2)); }
    }
    return { prims: P, parts: [['sp', dark ? 'Dark spores divided into many cells' : 'Long, thin spores with cross-walls']] };
  }
  if (kind === 'pycnid' || kind === 'colleto') {
    if (kind === 'pycnid') { P.push(S([0, 0.6, 0], 1.3, '#4A3626')); P.push(T([0, -0.5, 0], [0, -1.1, 0], 0.38, '#4A3626')); }
    else { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; P.push(T([Math.cos(a) * 1.1, 1.2, Math.sin(a) * 1.1], [Math.cos(a) * 1.3, -1.6, Math.sin(a) * 1.3], 0.06, '#3A2A1E')); } }
    const sp = o.sp || 'spindle';
    for (let i = 0; i < (sp === 'thread' ? 12 : 26); i++) {
      const p = [(r() - 0.5) * 1.6, -1.2 - r() * 1.1, (r() - 0.5) * 1.6], d = rdir(r), c = kind === 'colleto' ? '#E79A6A' : '#E6DFC8';
      if (sp === 'thread') { const [, U] = basis(d), pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8 - 0.5; pts.push(add(p, add(mul(d, t * 1.3), mul(U, Math.sin(t * 4) * 0.12)))); } P.push(...path(pts, 0.04, c)); }
      else if (sp === 'oval') { P.push(T(add(p, mul(d, -0.06)), add(p, mul(d, 0.06)), 0.13, c)); P.push(S(p, 0.2, '#F2EEE2', { glass: true })); }
      else P.push(T(add(p, mul(d, -0.15)), add(p, mul(d, 0.15)), 0.08, c));
    }
    const SP = { spindle: 'Spindle-shaped spores oozing from the opening', thread: 'Long, thread-like spores oozing from the opening', oval: 'Oval spores, each in a coat of slime' };
    return { prims: P, parts: kind === 'pycnid' ? [['body', 'Dark flask-shaped spore case'], ['sp', SP[sp]]] : [['body', 'Dark bristles (setae)'], ['sp', 'A mound of pink-orange spores']] };
  }
  if (kind === 'powdery') {
    for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.4; P.push(T([x, 1.9, 0], [x, 1.0, 0], 0.13, hy)); for (let k = 0; k < 5; k++) P.push(T([x, 0.85 - k * 0.42, 0], [x, 0.65 - k * 0.42, 0], 0.17, '#F4F1E6')); }
    return { prims: P, parts: [['body', 'Short upright stalks'], ['sp', 'Chains of barrel-shaped white spores']] };
  }
  const oval = (p, d, l, w, c) => P.push(T(add(p, mul(d, -l / 2)), add(p, mul(d, l / 2)), w, c));
  if (kind === 'botrytis') {
    // a tall dark stalk that branches at the top; each branch tip carries a bunch of grey oval spores
    P.push(T([0, 1.9, 0], [0, -0.7, 0], 0.11, '#8A7F6A'));
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU, tip = [Math.cos(a) * 0.95, -1.3 - (i % 2) * 0.25, Math.sin(a) * 0.95];
      P.push(T([0, -0.7, 0], tip, 0.07, '#8A7F6A'));
      for (let k = 0; k < 9; k++) oval(add(tip, mul(rdir(r), 0.3 * Math.sqrt(r()))), rdir(r), 0.16, 0.11, '#9C9A90');
    }
    return { prims: P, parts: [['body', 'A tall stalk branching at the top'], ['sp', 'Grey oval spores in grape-like bunches']] };
  }
  if (kind === 'sclero') {
    // fluffy threads spreading over the surface, with hard round resting bodies (sclerotia) in them
    for (let k = 0; k < 9; k++) { const pts = []; let q = [(r() - 0.5) * 4.6, (r() - 0.5) * 1.2, (r() - 0.5) * 2.4], d = rdir(r); for (let i = 0; i < 12; i++) { d = nrm(add(d, mul(rdir(r), 0.5))); q = add(q, mul(d, 0.38)); pts.push(q); } P.push(...path(pts, 0.05, o.hy || '#F1EEE4')); }
    for (let i = 0; i < (o.n || 6); i++) {
      const c = [(r() - 0.5) * 4, (r() - 0.5) * 1.8, (r() - 0.5) * 2.2], rr = o.size * (0.7 + r() * 0.5);
      P.push(S(c, rr, o.sc)); if (o.lumpy) P.push(S(add(c, mul(rdir(r), rr * 0.6)), rr * 0.75, o.sc));
    }
    return { prims: P, parts: [['body', o.dark ? 'Dark threads' : 'White, cottony threads'], ['scl', o.dark ? 'Tiny black resting bodies (microsclerotia)' : o.lumpy ? 'Hard black resting bodies (sclerotia)' : o.sc === '#2B2520' ? 'Tiny black resting bodies (sclerotia)' : 'Small round resting bodies (sclerotia), like seeds']] };
  }
  if (kind === 'pin') {
    // pin moulds: tall unbranched stalks topped by round spore sacs; root-like threads at the base
    const n = o.small ? 5 : 3;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (o.small ? 0.8 : 1.3), z = (i % 2 - 0.5) * 0.6, top = [x, o.small ? -0.6 : -1.0 + (i % 2) * 0.4, z];
      P.push(...path([[x, 1.9, z], [x + 0.05, 0.6, z], top], o.small ? i2 => 0.09 - 0.05 * i2 : 0.08, o.stalk || hy));
      P.push(S(add(top, [0, -(o.head || 0.55), 0]), o.head || 0.55, sc));
      if (o.spiny) geodesic(1).forEach(d => P.push(S(add(add(top, [0, -(o.head || 0.55), 0]), mul(d, o.head || 0.55)), 0.06, '#5A4028')));
      if (o.rhiz) for (let k = 0; k < 4; k++) { const a = k / 4 * TAU + i; P.push(...path([[x, 1.9, z], [x + Math.cos(a) * 0.3, 2.15, z + Math.sin(a) * 0.3], [x + Math.cos(a) * 0.55, 2.3, z + Math.sin(a) * 0.55]], 0.035, hy)); }
    }
    return { prims: P, parts: [['body', o.small ? 'Tapering stalks with no cross-walls' : 'Upright stalks with no cross-walls'], ['sp', o.spiny ? 'Heads covered in brown spores' : 'Round spore sacs (sporangia) at the tips'], o.rhiz && ['rh', 'Root-like threads where the stalks start']].filter(Boolean) };
  }
  if (kind === 'whorl') {
    // an upright stalk with rings (whorls) of slender bottle-shaped cells, each making spores at its tip
    P.push(T([0, 1.9, 0], [0, -1.8, 0], 0.09, hy));
    [0.9, -0.1, -1.1].forEach((y, j) => {
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * TAU + j * 0.7, d = nrm([Math.cos(a), -0.8, Math.sin(a)]), b = [0, y, 0], tip = add(b, mul(d, 0.75));
        P.push(...path([b, add(b, mul(d, 0.3)), tip], t => 0.075 - 0.045 * t, hy));
        if (o.chain) for (let k = 0; k < 4; k++) P.push(S(add(tip, mul(d, 0.12 + k * 0.17)), 0.08, sc));
        else for (let k = 0; k < 6; k++) P.push(S(add(add(tip, mul(d, 0.15)), mul(rdir(r), 0.12)), 0.075, sc));
      }
    });
    return { prims: P, parts: [['body', 'Rings of slender, bottle-shaped cells on an upright stalk'], ['sp', o.chain ? 'Chains of small spores at their tips' : 'Small sticky heads of spores at their tips']] };
  }
  if (kind === 'rhizoc') {
    // thick threads that branch at right angles, pinched just after each branch; no spores
    const c = '#B9905C';
    [[-2.4, 0.3, 0], [-2.4, -0.9, 0.6]].forEach((st, j) => {
      const end = add(st, [4.8, 0, 0]); P.push(T(st, end, 0.17, c));
      for (let i = 0; i < 3; i++) { const x = st[0] + 0.9 + i * 1.4, b = [x, st[1], st[2]], s = (i + j) % 2 ? 1 : -1; P.push(T(add(b, [0.18, 0, 0]), add(b, [0.18, s * 0.15, 0]), 0.1, c)); P.push(T(add(b, [0.18, s * 0.15, 0]), add(b, [0.18, s * 1.3, 0]), 0.16, c)); }
    });
    return { prims: P, parts: [['body', 'Thick brown threads that branch at right angles'], ['pinch', 'Each branch is pinched where it starts'], ['no', 'No spores']] };
  }
  // spores of the dark-spored leaf-spot fungi
  const seg = (p, d, ws, step, c1, c2) => ws.forEach((w, k) => P.push(T(add(p, mul(d, k * step)), add(p, mul(d, k * step + step * 0.8)), w, k % 2 ? c1 : c2)));
  if (kind === 'alter') {
    for (let i = 0; i < (o.chain ? 2 : 4); i++) {
      let p0 = [(r() - 0.5) * 3.4, (r() - 0.5) * 2.4, (r() - 0.5) * 1.8]; const d = o.chain ? nrm([1, (r() - 0.5) * 0.4, (r() - 0.5) * 0.4]) : rdir(r);
      for (let s = 0; s < (o.chain ? 3 : 1); s++) {
        const n = 6, ws = [...Array(n)].map((_, k) => 0.34 * Math.sin(Math.PI * (k + 0.8) / (n + 1.2)) + 0.05);
        seg(p0, d, ws, 0.27, '#6B4F32', '#4C3622');
        // lengthwise walls that make the spore look like brickwork
        const [, U] = basis(d); for (let k = 1; k < n - 1; k += 2) P.push(T(add(add(p0, mul(d, k * 0.27)), mul(U, ws[k] * 0.98)), add(add(p0, mul(d, k * 0.27 + 0.22)), mul(U, ws[k] * 0.98)), 0.035, '#2E2016'));
        const tip = add(p0, mul(d, n * 0.27));
        if (o.beak) P.push(T(tip, add(tip, mul(d, o.chain ? 0.25 : 1.1)), 0.05, '#8C7458'));
        p0 = add(tip, mul(d, o.beak && !o.chain ? 1.2 : 0.3));
      }
    }
    return { prims: P, parts: [['sp', o.beak ? 'Club-shaped brown spores with walls across and along, like brickwork' : 'Brown spores with walls across and along, like brickwork'], o.beak && ['beak', o.chain ? 'Spores in chains, each with a short beak' : 'A long, thin beak at the tip']].filter(Boolean) };
  }
  if (kind === 'helm') {
    for (let i = 0; i < 4; i++) {
      const c = [(r() - 0.5) * 3, (r() - 0.5) * 2.8, (r() - 0.5) * 1.8], [D, U] = basis(rdir(r)), n = o.bent ? 4 : 8, Lh = o.bent ? 1.2 : 2.6, pts = [];
      for (let k = 0; k <= n; k++) { const t = k / n - 0.5; pts.push(add(c, add(mul(D, t * Lh), mul(U, -t * t * (o.bent ? 1.6 : 0.6))))); }
      for (let k = 0; k < n; k++) P.push(T(pts[k], add(pts[k], mul(sub(pts[k + 1], pts[k]), 0.82)), (o.bent && k === 2 ? 0.36 : 0.26) * (k === 0 || k === n - 1 ? 0.85 : 1), k % 2 ? '#5E4630' : '#4A3624'));
      if (o.hilum) P.push(T(pts[0], add(pts[0], mul(sub(pts[0], pts[1]), 0.5)), 0.08, '#2E2016'));
    }
    return { prims: P, parts: [['sp', o.bent ? 'Bent dark spores; one middle cell is bigger than the rest' : 'Long, dark spores with many walls across them'], o.hilum && ['scar', 'A scar sticking out at the base of each spore']].filter(Boolean) };
  }
  if (kind === 'pestalo') {
    for (let i = 0; i < 4; i++) {
      const p0 = [(r() - 0.5) * 3, (r() - 0.5) * 2.6, (r() - 0.5) * 1.8], d = rdir(r), [, U, W2] = basis(d);
      [0.14, 0.26, 0.28, 0.26, 0.14].forEach((w, k) => P.push(T(add(p0, mul(d, k * 0.34)), add(p0, mul(d, k * 0.34 + 0.28)), w, k === 0 || k === 4 ? '#ECE6D4' : k === 2 ? '#4E3A26' : '#6B4F32')));
      const top = add(p0, mul(d, 1.65));
      [-1, 0, 1].forEach(s => P.push(...path([top, add(top, add(mul(d, 0.4), mul(U, s * 0.35))), add(top, add(mul(d, 0.8), add(mul(U, s * 0.75), mul(W2, s * 0.2))))], 0.025, '#ECE6D4')));
      P.push(T(p0, add(p0, mul(d, -0.45)), 0.025, '#ECE6D4'));
    }
    return { prims: P, parts: [['sp', 'Spores of five cells: three brown in the middle, a clear cell at each end'], ['app', 'Hair-like threads at the tip']] };
  }
  if (kind === 'pyric') {
    for (let i = 0; i < 6; i++) {
      const p0 = [(r() - 0.5) * 3.6, (r() - 0.5) * 2.6, (r() - 0.5) * 2], d = rdir(r);
      [[0.0, 0.34], [0.36, 0.3], [0.66, 0.17]].forEach(([o2, w], k) => P.push(T(add(p0, mul(d, o2)), add(p0, mul(d, o2 + 0.22)), w, k % 2 ? '#DCD3BC' : '#E8E1CE')));
    }
    return { prims: P, parts: [['sp', 'Pear-shaped clear spores of three cells']] };
  }
  if (kind === 'arthro') {
    for (let i = 0; i < 4; i++) { const p0 = [(r() - 0.5) * 3, (r() - 0.5) * 2.6, (r() - 0.5) * 2], d = rdir(r); for (let k = 0; k < 6; k++) P.push(T(add(p0, mul(d, k * 0.36)), add(p0, mul(d, k * 0.36 + 0.3)), 0.17, k % 2 ? '#4C3622' : '#6B4F32')); }
    return { prims: P, parts: [['sp', 'Chains of dark, box-shaped spores that break apart']] };
  }
  // generic: a stalk with spore balls
  P.push(T([0, 1.9, 0], [0, -1.4, 0], 0.1, hy));
  [[-0.9, 1], [0.1, -1], [-1.4, 0]].forEach(([y, s], i) => { const tip = [s * 0.7, y - 0.4, (i - 1) * 0.4]; if (s) P.push(T([0, y, 0], tip, 0.07, hy)); ball(s ? tip : [0, -1.6, 0], 0.2, 8, sc, 0.12); });
  return { prims: P, parts: [['body', 'Threads and a spore stalk'], ['sp', 'Spores']] };
};
M.oomycete = o => {
  const r = rng(11), P = [], hy = '#DAD4BE';
  ground(P, r, hy);
  const lemon = (p, d) => { P.push(T(add(p, mul(d, 0.1)), add(p, mul(d, 0.5)), 0.32, '#E9E4D2')); P.push(S(add(p, mul(d, 0.88)), 0.09, '#D2CAB0')); };
  if (o.kind === 'whiterust') {
    for (let i = 0; i < 5; i++) { const x = (i - 2) * 0.6; P.push(T([x, 1.9, 0], [x, 1.2, 0], 0.16, hy)); for (let k = 0; k < 5; k++) P.push(S([x, 0.95 - k * 0.48, 0], 0.22, '#F6F4EE')); }
    return { prims: P, parts: [['body', 'Club-shaped stalks'], ['sp', 'Chains of round white spores']] };
  }
  if (o.kind === 'downy') {
    const tree = (p, d, l, depth) => { const q = add(p, mul(d, l)); P.push(T(p, q, 0.08 - depth * 0.012, hy)); if (depth >= 3) { lemon(q, d); return; } const [, U, W] = basis(d); const a = depth * 1.3; [1, -1].forEach(s => tree(q, nrm(add(d, mul(add(mul(U, Math.cos(a)), mul(W, Math.sin(a))), s * 0.9))), l * 0.62, depth + 1)); };
    tree([0, 1.9, 0], [0, -1, 0], 1.5, 0);
    return { prims: P, parts: [['body', 'Tree-like stalk that branches in pairs'], ['sp', 'Lemon-shaped sporangia at the tips']] };
  }
  lemon([0.4, 1.6, 0], nrm([0.3, -1, 0.1])); lemon([-1.2, 1.5, 0.4], nrm([-0.4, -1, 0]));
  P.push(T([0.4, 1.9, 0], [0.4, 1.6, 0], 0.07, hy));
  for (let i = 0; i < 5; i++) { const c = [(r() - 0.5) * 4, -0.6 - r() * 1.4, (r() - 0.5) * 2], d = rdir(r); P.push(S(c, 0.16, '#E9E4D2')); P.push(...flagellum(c, d, 1.1, 0.07, 0.4, 0.025, '#F4F0E4')); P.push(...flagellum(c, mul(d, -1), 0.8, 0.06, 0.35, 0.025, '#F4F0E4')); }
  return { prims: P, parts: [['body', 'Threads with no cross-walls'], ['sp', 'Lemon-shaped sporangia'], ['zoo', 'Swimming zoospores, each with two flagella']] };
};
M.amf = () => {
  const r = rng(13), P = [], hy = '#E2D6A8';
  P.push(S([0, -0.3, 0], 1.25, '#C9A14A')); P.push(T([0, 0.95, 0], [0, 1.6, 0], 0.18, hy));
  const grow = (p, d, n) => { const pts = [p]; let q = p, dd = d; for (let i = 0; i < n; i++) { dd = nrm(add(dd, mul(rdir(r), 0.3))); q = add(q, mul(dd, 0.42)); pts.push(q); } P.push(...path(pts, 0.07, hy)); return q; };
  for (let k = 0; k < 4; k++) { const q = grow([0, 1.6, 0], nrm([Math.cos(k * 1.6), 0.15, Math.sin(k * 1.6)]), 8); if (k % 2) P.push(T(q, add(q, [0.25, 0, 0.1]), 0.2, '#E8DCA6')); }
  return { prims: P, parts: [['body', 'One large spore, visible to the naked eye as a speck'], ['hy', 'Threads that reach into the soil']] };
};
M.nematode = (o = {}) => {
  const P = [], worm = (f, n, rr, c) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(f(i / n)); P.push(...path(pts, t => 0.04 + rr * Math.pow(Math.sin(Math.PI * Math.min(0.98, Math.max(0.03, t))), 0.45), c || '#D9CCA8')); P.push(T(pts[0], add(pts[0], mul(nrm(sub(pts[0], pts[2])), 0.3)), 0.022, '#5A4A30')); return pts; };
  if (o.kind === 'spiral') {
    worm(t => { const a = t * TAU * 1.6; return [Math.cos(a) * (1.9 - t * 1.0), Math.sin(a) * (1.9 - t * 1.0), (t - 0.5) * 0.8]; }, 80, 0.22);
    return { prims: P, parts: [['body', 'A worm that rests coiled in a spiral'], ['st', 'Needle-like stylet at the head, for piercing roots']] };
  }
  if (o.kind === 'rootknot' || o.kind === 'reniform' || o.kind === 'citrus') {
    const root = '#B79868';
    P.push(T([-3.4, 1.7, 0], [3.4, 1.7, 0], 0.55, root));
    if (o.kind === 'rootknot') { P.push(S([0.2, 0.3, 0], 1.0, '#F4F0E4')); P.push(T([0.2, 1.2, 0], [0.2, 1.65, 0], 0.18, '#F4F0E4')); }
    if (o.kind === 'reniform') { const pts = []; for (let i = 0; i <= 24; i++) { const a = Math.PI * (0.15 + 0.7 * i / 24); pts.push([Math.cos(a) * -1.3 + 0.2, 1.3 - Math.sin(a) * 1.3, 0]); } P.push(...path(pts, t => 0.12 + 0.4 * Math.sin(Math.PI * t), '#F1E7CC')); P.push(T([-0.9, 1.0, 0], [-1.0, 1.6, 0], 0.09, '#F1E7CC')); }
    if (o.kind === 'citrus') { P.push(T([-0.6, 1.6, 0], [-0.3, 0.6, 0], 0.08, '#F1E7CC')); P.push(...path([[-0.3, 0.6, 0], [0.4, 0.1, 0.1], [1.3, 0.3, 0]], t => 0.14 + 0.42 * Math.sin(Math.PI * (0.2 + 0.6 * t)), '#F1E7CC')); }
    worm(t => [(t - 0.5) * 3.2 + 0.4, -1.6 + Math.sin(t * 6) * 0.25, 0.4], 40, 0.1);
    const F = { rootknot: 'A swollen, pear-shaped female with her head in the root', reniform: 'A swollen, kidney-shaped female with her head in the root', citrus: 'A female with a slim head buried in the root and a swollen body outside it' };
    return { prims: P, parts: [['host', 'Root'], ['fem', F[o.kind]], ['body', o.kind === 'rootknot' ? 'A young worm, which moves through soil to find a root' : 'A young worm']] };
  }
  worm(t => [(t - 0.5) * 7, Math.sin(t * 7) * 0.5, Math.cos(t * 5) * 0.4], 60, 0.2);
  return { prims: P, parts: [['body', 'A long worm, tapering at both ends'], ['st', 'Needle-like stylet at the head, for piercing roots']] };
};
M.blobs = () => {
  const r = rng(17), P = [];
  for (let i = 0; i < 9; i++) P.push(S([(r() - 0.5) * 4, (r() - 0.5) * 3, (r() - 0.5) * 2.4], 0.3 + r() * 0.5, '#C98FA0'));
  return { prims: P, parts: [['body', 'Soft, round to shapeless cells with no wall']] };
};
/* parasitic plants */
M.dodder = () => {
  const P = [], r = rng(19), stem = '#5E9A48', thr = '#E8A030';
  P.push(T([0, 2.6, 0], [0, -2.6, 0], 0.32, stem));
  [[1.4, 1], [-0.2, -1], [-1.7, 1]].forEach(([y, s]) => { const a = [0, y, 0], b = [s * 1.5, y - 0.6, 0.3 * s]; P.push(T(a, mul(add(a, b), 0.5), 0.05, stem)); P.push(LF(mul(add(a, b), 0.5), b, [0, 0, 0.45], '#6FAE55')); });
  // two dodder threads twining up the stem, with suckers (haustoria) pressed into it
  [0, Math.PI].forEach((ph, j) => {
    const pts = [];
    for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * TAU * 3.2 + ph, y = 2.4 - t * 4.8; pts.push([Math.cos(a) * 0.46, y, Math.sin(a) * 0.46]); if (i % 15 === 7) P.push(T([Math.cos(a) * 0.42, y, Math.sin(a) * 0.42], [Math.cos(a) * 0.3, y, Math.sin(a) * 0.3], 0.07, '#C77F1E')); }
    P.push(...path(pts, 0.075, thr));
    // a loose thread reaching out for the next host
    const e = pts[j ? 25 : 60], out = [];
    for (let i = 0; i <= 20; i++) { const t = i / 20; out.push([e[0] + (j ? -1 : 1) * t * 2.4, e[1] - Math.sin(t * Math.PI) * 0.9 + t * 0.6, e[2] + t * 0.8]); }
    P.push(...path(out, 0.07, thr));
  });
  // small clusters of pale flowers on the threads
  [[0.46, 0.9, 0], [-0.46, -0.8, 0.1], [0.1, -1.9, 0.46]].forEach(c => { for (let i = 0; i < 9; i++) P.push(S(add(c, mul(rdir(r), 0.22)), 0.1, '#F7F0D8')); });
  return { prims: P, parts: [['thr', 'Leafless yellow-orange threads twine round the host stem'], ['hau', 'Small suckers (haustoria) press into the stem and draw its sap'], ['fl', 'Clusters of tiny pale flowers'], ['host', 'Green host stem']] };
};
M.mistletoe = () => {
  const P = [], r = rng(23), leaf = '#5C7A2A', st = '#7E7A42';
  P.push(...path([[-3.2, 1.4, -0.3], [-1, 0.9, 0], [1, 0.6, 0.1], [3.2, 0.9, 0.3]], 0.3, '#7A5A3C'));
  P.push(S([0, 0.62, 0.05], 0.55, '#8C7048'));
  // the mistletoe's own stems, forking, with thick leaves in pairs
  const grow = (p, d, n, depth) => {
    const q = add(p, mul(d, 0.9)); P.push(T(p, q, 0.09 - depth * 0.015, st));
    const [, U] = basis(d);
    [1, -1].forEach(s => { const side = nrm(add(mul(U, s), mul(d, 0.5))); P.push(LF(q, add(q, mul(side, 1.05)), mul(nrm(cross(side, [0, 0, 1])), 0.28 + r() * 0.06), leaf)); });
    if (depth === 2) for (let i = 0; i < 4; i++) { const f = add(q, mul(rdir(r), 0.15)), fd = nrm(add(add(d, [0, -0.6, 0.5]), mul(rdir(r), 0.7))); P.push(T(f, add(f, mul(fd, 0.6)), 0.085, '#D2463A')); P.push(S(add(f, mul(fd, 0.68)), 0.09, '#F2C14E')); }
    if (depth < 2) [-0.55, 0.55].forEach(k => grow(q, nrm(add(d, mul(U, k))), n, depth + 1));
  };
  [[-0.6, -1, 0.2], [0.5, -1, -0.2], [0.1, -0.6, 0.9]].forEach(d => grow([0, 0.3, 0], nrm(d), 0, 0));
  return { prims: P, parts: [['host', 'Host tree branch'], ['hau', 'Swollen joint where the mistletoe roots into the branch'], ['lf', 'Its own thick, leathery leaves'], ['fl', 'Red tube-shaped flowers']] };
};
/* protists and algae */
/* a zoospore with two flagella of unequal length, as in the club-root protists */
function zoo2(P, c, d, col) { P.push(S(c, 0.17, col)); P.push(...flagellum(c, d, 0.55, 0.05, 0.3, 0.022, '#F4F0E4')); P.push(...flagellum(c, mul(d, -1), 1.3, 0.07, 0.4, 0.022, '#F4F0E4')); }
M.clubroot = () => {
  const r = rng(29), P = [];
  // swollen root cells (see-through), each packed with tiny resting spores
  [[-1.2, 0.2, 0, 1.25], [1.15, -0.25, 0.3, 1.1], [0, 1.2, -0.6, 0.95]].forEach(([x, y, z, R0]) => {
    P.push(S([x, y, z], R0, '#E6DCC0', { glass: true }));
    for (let i = 0; i < 60; i++) P.push(S(add([x, y, z], mul(rdir(r), (R0 - 0.15) * Math.cbrt(r()))), 0.1, '#8E7A56'));
  });
  [[-1.4, -1.9, 0.6], [1.8, 1.5, -0.4]].forEach(c => zoo2(P, c, rdir(r), '#EDE6D2'));
  return { prims: P, parts: [['cell', 'Swollen root cells, made to grow and divide by the protist'], ['sp', 'Each cell packed with tiny round resting spores'], ['zoo', 'Swimming zoospores, each with two flagella of unequal length']] };
};
M.spongeballs = () => {
  const r = rng(31), P = [], pts = geodesic(2);
  // sponge-like balls of resting spores, with gaps and channels through them
  [[-1.1, -0.3, 0, 1.05], [1.15, 0.5, -0.3, 0.85], [0.2, 1.6, 0.5, 0.6]].forEach(([x, y, z, R0], j) => {
    const keep = pts.filter((p, i) => Math.sin(p[0] * 7 + j) + Math.cos(p[1] * 6 + p[2] * 5) > -0.6);
    keep.forEach(d => P.push(S(add([x, y, z], mul(d, R0)), R0 * 0.16, '#9A6A3C')));
    for (let i = 0; i < 12; i++) P.push(S(add([x, y, z], mul(rdir(r), R0 * 0.55 * Math.cbrt(r()))), R0 * 0.15, '#7E5530'));
  });
  zoo2(P, [1.9, -1.4, 0.4], [1, 0.3, 0], '#EDE6D2');
  return { prims: P, parts: [['ball', 'Sponge-like balls of resting spores, with channels through them'], ['zoo', 'A zoospore, which swims to the next tuber or root']] };
};
M.cephaleuros = () => {
  const r = rng(37), P = [], th = '#D9772E';
  P.push(LF([-2.5, 1.0, -0.4], [2.5, 1.0, 0.4], [0, 0, 1.7], '#5E8E45'));
  // orange threads spreading in a disc under the leaf skin
  for (let k = 0; k < 9; k++) { const a = k / 9 * TAU, pts = []; for (let i = 0; i <= 8; i++) { const d = i * 0.19, w = Math.sin(i * 1.3 + k) * 0.08; pts.push([Math.cos(a + w) * d, 0.95, Math.sin(a + w) * d * 0.8]); } P.push(...path(pts, 0.1, th)); }
  // upright hairs with swollen heads, each ringed by spore sacs on curved stalks
  [[0, 0], [0.75, 0.35], [-0.6, 0.55], [-0.3, -0.75], [0.55, -0.6]].forEach(([x, z], j) => {
    const h = 1.3 + r() * 0.5, top = [x, 0.97 - h, z];
    P.push(T([x, 0.97, z], top, 0.08, '#C46A2A')); P.push(S(top, 0.21, '#C46A2A'));
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + j, mid = add(top, [Math.cos(a) * 0.28, -0.07, Math.sin(a) * 0.28]), end = add(top, [Math.cos(a) * 0.48, 0.18, Math.sin(a) * 0.48]); P.push(...path([top, mid, end], 0.035, '#C46A2A')); P.push(S(end, 0.17, '#E8913C')); }
  });
  return { prims: P, parts: [['leaf', 'Leaf surface'], ['th', 'Orange threads spreading in a disc under the leaf skin'], ['hair', 'Hair-like stalks standing up from the spot'], ['sp', 'Spore sacs on curved stalks around each swollen tip']] };
};
/* viruses */
M.helixRod = o => {
  const P = [], L = o.L || 6, R0 = o.R || 0.42, per = 12, turns = Math.round(L / 0.2);
  const axis = t => o.bend ? [(t - 0.5) * L, Math.sin(t * 3.2) * L * 0.12, Math.cos(t * 2.4) * L * 0.1] : [(t - 0.5) * L, 0, 0];
  for (let i = 0; i < turns * per; i++) {
    const t = i / (turns * per), p = axis(t), q = axis(Math.min(1, t + 0.01)), [D, U, W] = basis(sub(q, p)), a = i / per * TAU;
    P.push(S(add(p, add(mul(U, Math.cos(a) * R0), mul(W, Math.sin(a) * R0))), o.sr || 0.16, i % per ? '#8FA7C9' : '#7690B8'));
  }
  return { prims: P, parts: [['body', 'Protein units wound in a spiral around the RNA']], fixed: true };
};
M.ico = o => {
  const P = [], pts = geodesic(o.sub || 2), centres = o.twin ? [[-0.8, 0, 0], [0.8, 0, 0]] : [[0, 0, 0]];
  centres.forEach((c, j) => pts.forEach((d, i) => { if (o.twin && (j ? d[0] < -0.3 : d[0] > 0.3)) return; P.push(S(add(c, d), o.sr || 0.15, i < 12 ? '#5E78A8' : '#9FB4D4')); }));
  return { prims: P, parts: [['body', o.twin ? 'Two round shells joined as a pair' : 'A round shell of protein units, with 20 flat faces']], fixed: true };
};
M.bacilli = () => {
  const P = [], R0 = 1;
  for (let k = 0; k <= 6; k++) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + k * 0.26; P.push(S([(k - 3) * 0.42, Math.cos(a) * R0, Math.sin(a) * R0], 0.24, '#9FB4D4')); }
  geodesic(1).forEach(d => { if (d[0] > 0.2) P.push(S([1.26 + d[0] * R0 * 0.9, d[1] * R0, d[2] * R0], 0.24, '#8FA7C9')); if (d[0] < -0.2) P.push(S([-1.26 + d[0] * R0 * 0.9, d[1] * R0, d[2] * R0], 0.24, '#8FA7C9')); });
  return { prims: P, parts: [['body', 'A short rod with rounded ends (bacilliform)']], fixed: true };
};
M.tospo = () => {
  const P = [S([0, 0, 0], 1.05, '#B9A9C9', { glass: true })];
  geodesic(1).forEach(d => { P.push(T(mul(d, 1.05), mul(d, 1.35), 0.05, '#8C7AA6')); P.push(S(mul(d, 1.4), 0.1, '#8C7AA6')); });
  return { prims: P, parts: [['body', 'Round particle wrapped in a membrane'], ['sp', 'Spikes of protein that let thrips pick it up']], fixed: true };
};
M.viroid = () => {
  const P = [];
  for (let i = 0; i <= 50; i++) { const t = i / 50, x = (t - 0.5) * 6, a = t * TAU * 4, A = [x, Math.cos(a) * 0.3, Math.sin(a) * 0.3], B = [x, -Math.cos(a) * 0.3, -Math.sin(a) * 0.3]; P.push(S(A, 0.12, '#D2577F'), S(B, 0.12, '#E07FA0')); if (i % 2 === 0) P.push(T(A, B, 0.04, '#F1C6D4')); }
  return { prims: P, parts: [['body', 'A short ring of RNA folded into a rod: no protein coat at all']], fixed: true };
};

/* ---------- choosing a model ---------- */
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) % 100003; return h || 1; };
/* "0.7–0.8 × 2–3 µm" -> [width, length] in µm (middle of each range) */
function dims(s) {
  const m = String(s || '').match(/([\d.]+)(?:\s*[–-]\s*([\d.]+))?\s*×\s*([\d.]+)(?:\s*[–-]\s*([\d.]+))?\s*µm/);
  if (!m) return null;
  const a = (+m[1] + +(m[2] || m[1])) / 2, b = (+m[3] + +(m[4] || m[3])) / 2;
  return [Math.min(a, b), Math.max(a, b)];
}
const AMF_RE = /^(Glomus|Gigaspora|Scutellospora|Acaulospora|Rhizophagus|Funneliformis)\b/;
function modelFor(m, info) {
  const k = m.views.map(v => v.k).find(Boolean) || '', g = m.group, n = m.name, look = m.look || '';
  const VIR = { rod: () => M.helixRod({ L: 6 }), flex: () => M.helixRod({ L: 9, R: 0.3, sr: 0.13, bend: true }), potex: () => M.helixRod({ L: 6, R: 0.3, sr: 0.13, bend: true }), closter: () => M.helixRod({ L: 12, R: 0.3, sr: 0.13, bend: true }), tenui: () => M.helixRod({ L: 6, R: 0.2, sr: 0.1, bend: true }), iso: () => M.ico({}), nano: () => M.ico({}), polero: () => M.ico({}), reo: () => M.ico({ sub: 3, sr: 0.08 }), gemini: () => M.ico({ twin: true, sr: 0.15 }), bacilli: () => M.bacilli(), tospo: () => M.tospo(), viroid: () => M.viroid(), phytoplasma: () => M.blobs(), liber: () => M.rods({ gram: 'neg', L: 2.6, W: 0.5, seed: 5 }) };
  if (VIR[k] && (g === 'virus' || g === 'viroid' || g === 'phytoplasma' || k === 'liber')) return VIR[k]();
  if (g === 'virus' || g === 'viroid') return g === 'viroid' ? M.viroid() : M.ico({});
  if (g === 'phytoplasma') return M.blobs();
  if (g === 'animal') return M.nematode({ kind: /^Meloidogyne/.test(n) ? 'rootknot' : /^Rotylenchulus/.test(n) ? 'reniform' : /^Tylenchulus/.test(n) ? 'citrus' : /^Helicotylenchus/.test(n) ? 'spiral' : '' });
  if (g === 'protist') return /^Spongospora/.test(n) || /sponge/i.test(look) ? M.spongeballs() : M.clubroot();
  if (g === 'alga') return M.cephaleuros();
  if (g === 'plant') return /^Cuscuta/.test(n) || /thread/i.test(look) ? M.dodder() : M.mistletoe();
  if (g === 'bacterium' || g === 'mix') {
    if (/^(Anabaena|Cyanobacteria|Nostoc|Trichormus)/.test(n)) return M.filament();
    const f = info.field || '', units = (f.match(/class="u /g) || []).length || 1, fla = (f.match(/class="fla"/g) || []).length / units;
    const flag = !fla ? null : fla > 2.5 ? 'peri' : fla > 1.5 ? 'tuft' : 'polar';
    const coccus = /\bcocc|round cells|spheres|beads/i.test(look) && !/rod/i.test(look), dm = dims(m.size);
    // cell width and length from the recorded size (thicker cells drawn thicker; length kept in proportion)
    const W = dm ? 0.5 + 0.35 * Math.min(1, Math.max(0, (dm[0] - 0.5) / 1.0)) : 0.7, L = dm ? Math.min(3.4, W * Math.min(5, Math.max(1.3, dm[1] / dm[0]))) : 2.4;
    const arr = /\bchains?\b/i.test(look) ? 'chain' : /\bpairs?\b/i.test(look) ? 'pair' : '';
    return M.rods({ gram: info.gram, flag, coccus, arr, W, L: coccus ? W : L, seed: hash(n) });
  }
  if (g === 'actino') return M.actino({ single: /^Micromonospora/.test(n), seed: hash(n) });
  if (g === 'yeast') return M.yeast({});
  if (g === 'oomycete') return M.oomycete({ kind: k === 'downy' ? 'downy' : k === 'whiterust' ? 'whiterust' : 'sporangia' });
  if (g === 'fungus') {
    if (AMF_RE.test(n)) return M.amf();
    if (/^(Trichoderma|Gliocladium)/.test(n)) return M.mould({ kind: 'tricho' });
    if (/^Aspergillus/.test(n)) return M.mould({ kind: 'asper', spore: /niger|awamori/.test(n) ? '#3A3430' : /flavus/.test(n) ? '#B9B23C' : '#6E8B5A' });
    if (/^Penicillium/.test(n)) return M.mould({ kind: 'penic', spore: '#5D8F8A' });
    if (/^Metarhizium/.test(n)) return M.mould({ kind: 'columns', spore: '#6E8B3D' });
    if (/^Fusarium/.test(n) || k === 'fusarium') return M.mould({ kind: 'fusarium', spore: '#EADBD0' });
    if (k === 'rust') return M.mould({ kind: 'rust' });
    if (/^(Alternaria|Stemphylium)/.test(n)) return M.mould({ kind: 'alter', beak: /^Alternaria/.test(n), chain: /chains/i.test(look), seed: hash(n) });
    if (/^(Bipolaris|Exserohilum|Corynespora|Curvularia)/.test(n)) return M.mould({ kind: 'helm', bent: /^Curvularia/.test(n), hilum: /^Exserohilum/.test(n), seed: hash(n) });
    if (/Pestalotiopsis/.test(n)) return M.mould({ kind: 'pestalo', seed: hash(n) });
    if (/^Pyricularia/.test(n)) return M.mould({ kind: 'pyric' });
    if (/^Neoscytalidium/.test(n)) return M.mould({ kind: 'arthro' });
    if (/^Botrytis/.test(n)) return M.mould({ kind: 'botrytis' });
    if (/^Athelia/.test(n)) return M.mould({ kind: 'sclero', sc: '#B9884E', size: 0.3, n: 9 });
    if (/^Sclerotinia/.test(n)) return M.mould({ kind: 'sclero', sc: '#2B2520', size: 0.55, n: 4, lumpy: true });
    if (/^(Stromatinia|Sclerotium)/.test(n)) return M.mould({ kind: 'sclero', sc: '#2B2520', size: 0.2, n: 12 });
    if (/^Macrophomina/.test(n)) return M.mould({ kind: 'sclero', sc: '#1F1B18', size: 0.28, n: 10, lumpy: true, dark: true, hy: '#6B5A48' });
    if (/^Rhizopus/.test(n)) return M.mould({ kind: 'pin', spore: '#2A2622', rhiz: true });
    if (/^Mucor/.test(n)) return M.mould({ kind: 'pin', spore: '#8E8A80' });
    if (/^Choanephora/.test(n)) return M.mould({ kind: 'pin', spore: '#7A5A3A', head: 0.35, spiny: true });
    if (/^Mortierella/.test(n)) return M.mould({ kind: 'pin', spore: '#EEEAE0', small: true, head: 0.3 });
    if (/^Rhizoctonia/.test(n)) return M.mould({ kind: 'rhizoc' });
    if (/^(Verticillium|Lecanicillium)/.test(n)) return M.mould({ kind: 'whorl', spore: /^Verticillium/.test(n) ? '#ECE6D4' : '#F2EEE2' });
    if (/^(Purpureocillium|Isaria)/.test(n)) return M.mould({ kind: 'whorl', chain: true, spore: /^Purpureocillium/.test(n) ? '#B48AB4' : '#E3B9C4' });
    if (/smut|bunt/i.test(look) || /^(Ustilago|Sporisorium|Tilletia|Urocystis|Entyloma|Thecaphora)/.test(n)) return M.mould({ kind: 'smut' });
    if (k === 'pycnid') return M.mould({ kind: k, sp: /^(Septoria|Dolabra)/.test(n) ? 'thread' : /^Phyllosticta/.test(n) ? 'oval' : 'spindle' });
    if (k === 'dema' || k === 'cerco' || k === 'powdery') return M.mould({ kind: k, seed: hash(n) });
    if (k === 'colleto' || /^Colletotrichum/.test(n)) return M.mould({ kind: 'colleto' });
    if (/^(Beauveria|Lecanicillium|Isaria|Pochonia|Purpureocillium|Clonostachys|Hirsutella)/.test(n)) return M.mould({ kind: 'generic', spore: /^Purpureocillium/.test(n) ? '#B48AB4' : /^Isaria/.test(n) ? '#E3B9C4' : '#F2EEE2' });
    return M.mould({ kind: 'generic', spore: '#E6DFC8' });
  }
  return null;
}

/* ---------- a digital light microscope, for the About page ----------
   Built y-up and then flipped, because the renderer draws +y downwards. Front (where you sit) is +z. */
function microscope() {
  const P = [], dx = 0.5, dy = -1.65, U = p => [p[0] + dx, -(p[1] + dy), p[2]];
  const bx = (p, h, c, o) => P.push(BX(U(p), h, c, o)), cy = (a, b, r, c, o) => P.push(CY(U(a), U(b), r, c, o));
  const BODY = '#ECEAE4', DARK = '#2B2B2D', METAL = '#B8BCC2';
  // base, light and brightness dial
  bx([0, 0.13, 0.05], [0.72, 0.13, 0.9], BODY);
  cy([0, 0.26, 0.25], [0, 0.285, 0.25], 0.13, '#F2D35B', { cap: '#FFF4BF' });
  cy([0.72, 0.13, 0.62], [0.8, 0.13, 0.62], 0.09, DARK);
  // arm, curving forward at the top
  bx([0, 1.25, -0.62], [0.2, 1.0, 0.2], BODY);
  // focus knobs, both sides: big coarse knob, small fine knob outside it
  [-1, 1].forEach(sd => { cy([sd * 0.2, 1.0, -0.55], [sd * 0.36, 1.0, -0.55], 0.25, DARK); cy([sd * 0.36, 1.0, -0.55], [sd * 0.47, 1.0, -0.55], 0.13, METAL); });
  // stage, with a slide and a stained smear, and the stage-moving knobs underneath on the right
  bx([0, 1.36, 0.2], [0.6, 0.05, 0.55], DARK);
  bx([0, 1.425, 0.25], [0.4, 0.014, 0.14], '#CFE6F2', { glass: true, zb: 0.02 });
  P.push(S(U([0, 1.445, 0.25]), 0.045, '#7552B0'));
  cy([0.48, 1.31, 0.58], [0.48, 0.92, 0.58], 0.05, METAL); cy([0.48, 1.0, 0.58], [0.48, 0.92, 0.58], 0.08, DARK);
  // condenser under the stage, with its iris lever
  cy([0, 1.31, 0.25], [0, 1.02, 0.25], 0.15, DARK);
  P.push(T(U([0.13, 1.12, 0.25]), U([0.32, 1.12, 0.42]), 0.022, METAL));
  // head, nosepiece and objectives
  bx([0, 2.45, -0.15], [0.3, 0.2, 0.5], BODY);
  const nc = [0, 2.2, 0.1];
  cy([nc[0], 2.25, nc[2]], [nc[0], 2.1, nc[2]], 0.27, METAL);
  [['#4C8FD0', 0], ['#E2B93B', 1.57], ['#D2504A', 3.14], ['#F4F2EC', 4.71]].forEach(([band, a], i) => {
    const off = [Math.sin(a) * 0.15, 0, Math.cos(a) * 0.15], top = [nc[0] + off[0], 2.1, nc[2] + off[2]];
    const d = i === 0 ? [0, -1, 0] : nrm([Math.sin(a) * 0.35, -1, Math.cos(a) * 0.35]), L = i === 0 ? 0.48 : 0.36 - i * 0.03;
    const end = add(top, mul(d, L));
    cy(top, end, 0.07, METAL);
    cy(add(top, mul(d, L * 0.55)), add(top, mul(d, L * 0.62)), 0.073, band);
  });
  // two eyepieces leaning towards you, and the camera port straight up
  [-1, 1].forEach(sd => cy([sd * 0.13, 2.62, 0.15], add([sd * 0.13, 2.62, 0.15], mul(nrm([0, 0.62, 0.78]), 0.62)), 0.075, DARK));
  cy([0, 2.62, -0.35], [0, 3.0, -0.35], 0.09, METAL);
  bx([0, 3.16, -0.35], [0.2, 0.16, 0.2], DARK);
  // cable to a screen on its own stand, showing the live picture
  const sx = -1.4;
  P.push(...path([[-0.2, 3.18, -0.35], [-0.55, 3.25, -0.4], [-0.95, 3.0, -0.25], [sx + 0.2, 2.62, -0.06]].map(U), 0.022, '#3A3A3A'));
  bx([sx, 2.4, -0.02], [0.5, 0.34, 0.03], DARK);
  bx([sx, 2.4, 0.015], [0.45, 0.29, 0.006], '#F1ECF6', { zb: 0.05 });
  [[-0.2, 0.1, 0.5], [0.05, 0.12, -0.3], [0.22, -0.08, 0.9], [-0.1, -0.12, 0.2], [0.3, 0.15, 0.1]].forEach(([x, y, a]) => P.push(T(U([sx + x - Math.cos(a) * 0.06, 2.4 + y - Math.sin(a) * 0.06, 0.03]), U([sx + x + Math.cos(a) * 0.06, 2.4 + y + Math.sin(a) * 0.06, 0.03]), 0.022, '#7552B0', { zb: 0.1 })));
  cy([sx, 2.06, -0.04], [sx, 0.06, -0.04], 0.045, METAL);
  bx([sx, 0.03, -0.04], [0.3, 0.03, 0.22], DARK);
  return { prims: P, parts: [] };
}
M.microscope = microscope;

/* ---------- renderer ---------- */
function mount(host, model, opt) {
  const reduce = global.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  host.innerHTML = `<canvas class="m3d" tabindex="0" role="img" aria-label="${(opt.aria || '3D model').replace(/"/g, '&quot;')}. Drag or use the arrow keys to turn it."></canvas>`;
  const cv = host.firstChild, ctx = cv.getContext('2d');
  // fit the model into the field
  let maxr = 0; model.prims.forEach(q => { if (q.t === 's') maxr = Math.max(maxr, len(q.p) + q.r); else if (q.t === 'l') maxr = Math.max(maxr, len(q.a), len(q.b) + len(q.w) * 0.3); else if (q.t === 'p') q.pts.forEach((p, i) => { maxr = Math.max(maxr, len(p) + q.rs[i]); }); else if (q.t === 'b') maxr = Math.max(maxr, len(q.p) + len(q.h)); else maxr = Math.max(maxr, len(q.a) + q.r, len(q.b) + q.r); });
  let yaw = opt.yaw == null ? 0.6 : opt.yaw, pitch = opt.pitch == null ? -0.35 : opt.pitch, zoom = opt.zoom || 1, raf = 0, dragging = false, last = null, alive = true, idle = 0;
  const W = 340, H = 284, CX = 170, CY = 140, RF = 124;
  function size() { const dpr = Math.min(2, global.devicePixelRatio || 1), w = cv.clientWidth || W; cv.width = Math.round(w * dpr); cv.height = Math.round(w * H / W * dpr); }
  function draw() {
    const k = cv.width / W; ctx.setTransform(k, 0, 0, k, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#1E1A16'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(0, 0, W, H, 10) : ctx.rect(0, 0, W, H); ctx.fill();
    const box = opt.frame === 'box';
    if (!box) { ctx.fillStyle = '#3A332B'; ctx.beginPath(); ctx.arc(CX, CY, RF + 6, 0, TAU); ctx.fill(); }
    const bg = box ? ctx.createRadialGradient(CX, CY - 30, 20, CX, CY, W * 0.62) : ctx.createRadialGradient(CX - 30, CY - 40, 10, CX, CY, RF); bg.addColorStop(0, '#34404B'); bg.addColorStop(1, '#151B21');
    ctx.save(); ctx.beginPath(); if (box) { if (ctx.roundRect) ctx.roundRect(4, 4, W - 8, H - 8, 8); else ctx.rect(4, 4, W - 8, H - 8); } else ctx.arc(CX, CY, RF, 0, TAU); ctx.clip(); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const sc = (box ? RF * 0.98 : RF * 0.86) / maxr * zoom, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const rot = p => { const x = p[0] * cy + p[2] * sy, z0 = -p[0] * sy + p[2] * cy; return [x, p[1] * cp - z0 * sp, p[1] * sp + z0 * cp]; };
    const tf = p => { const [x, y, z] = rot(p), f = 6 / (6 - z / maxr); return [CX + x * sc * f, CY + y * sc * f, z / maxr, f]; };
    const items = model.prims.map(q => { if (q.t === 's') { const P = tf(q.p); return { q, P, z: P[2] }; } if (q.t === 'l') { const m = mul(add(q.a, q.b), 0.5), A = tf(q.a), B = tf(q.b), L = tf(add(m, q.w)), R = tf(sub(m, q.w)), nz = Math.abs(rot(nrm(cross(sub(q.b, q.a), q.w)))[2]); return { q, A, B, L, R, nz, z: (A[2] + B[2]) / 2 }; }
      if (q.t === 'p') { const Ps = q.pts.map(tf); return { q, Ps, z: Ps.reduce((a, p) => a + p[2], 0) / Ps.length }; }
      if (q.t === 'b') { const P = tf(q.p); return { q, z: P[2] + (q.zb || 0) }; }
      if (q.t === 'c') { const A = tf(q.a), B = tf(q.b); return { q, A, B, z: (A[2] + B[2]) / 2 + (q.zb || 0) }; }
      const A = tf(q.a), B = tf(q.b); return { q, A, B, z: (A[2] + B[2]) / 2 }; });
    items.sort((a, b) => a.z - b.z);
    items.forEach(it => {
      const q = it.q, fog = Math.max(0, Math.min(0.45, (0.4 - it.z) * 0.32)), base = mixc(q.c, BG, fog);
      if (q.t === 's') {
        const [x, y, , f] = it.P, r = Math.max(0.6, q.r * sc * f);
        const g = ctx.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.08, x, y, r);
        g.addColorStop(0, css(mixc(base, WHITE, 0.55), q.glass ? 0.75 : 1)); g.addColorStop(0.55, css(base, q.glass ? 0.7 : 1)); g.addColorStop(1, css(mixc(base, BLACK, 0.45), q.glass ? 0.75 : 1));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      } else if (q.t === 'l') {
        // leaf: brighter when it faces you, darker when seen edge-on
        const { A, B, L, R, nz } = it, mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2;
        const col = mixc(base, nz > 0.5 ? WHITE : BLACK, nz > 0.5 ? (nz - 0.5) * 0.25 : (0.5 - nz) * 0.6);
        ctx.fillStyle = css(col); ctx.strokeStyle = css(mixc(col, BLACK, 0.35)); ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(2 * L[0] - mx, 2 * L[1] - my, B[0], B[1]); ctx.quadraticCurveTo(2 * R[0] - mx, 2 * R[1] - my, A[0], A[1]); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = css(mixc(col, WHITE, 0.25)); ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke();
      } else if (q.t === 'b') {
        // box: draw the faces that face you, lit from the top left
        const [hx, hy, hz] = q.h, c0 = q.p;
        const faces = [[[1, 0, 0], [0, 1, 0], [0, 0, 1], hx, hy, hz], [[-1, 0, 0], [0, 1, 0], [0, 0, 1], hx, hy, hz], [[0, 1, 0], [1, 0, 0], [0, 0, 1], hy, hx, hz], [[0, -1, 0], [1, 0, 0], [0, 0, 1], hy, hx, hz], [[0, 0, 1], [1, 0, 0], [0, 1, 0], hz, hx, hy], [[0, 0, -1], [1, 0, 0], [0, 1, 0], hz, hx, hy]];
        faces.forEach(([n, u, v, dn, du, dv]) => {
          const rn = rot(n); if (rn[2] <= 0.001) return;
          const ctr = add(c0, mul(n, dn)), pts = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => tf(add(ctr, add(mul(u, a * du), mul(v, b * dv)))));
          const lit = 0.55 * rn[2] - 0.35 * rn[1] - 0.15 * rn[0], col = lit > 0.3 ? mixc(base, WHITE, Math.min(0.35, (lit - 0.3) * 0.6)) : mixc(base, BLACK, Math.min(0.5, (0.3 - lit) * 0.7));
          ctx.fillStyle = css(col, q.glass ? 0.6 : 1); ctx.strokeStyle = css(mixc(col, BLACK, 0.3)); ctx.lineWidth = 0.6; ctx.lineJoin = 'round';
          ctx.beginPath(); pts.forEach((P, i) => i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
        });
      } else if (q.t === 'c') {
        // cylinder: the outline of both rims, shaded across, then the end that faces you
        const ax = sub(q.b, q.a), [, u, v] = basis(ax), N = 18, rim = (c) => Array.from({ length: N }, (_, i) => tf(add(c, add(mul(u, Math.cos(i / N * TAU) * q.r), mul(v, Math.sin(i / N * TAU) * q.r)))));
        const RA = rim(q.a), RB = rim(q.b), hull = (P) => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); const lo = [], hi = []; for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of P.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); } return lo.slice(0, -1).concat(hi.slice(0, -1)); };
        const H = hull(RA.concat(RB)), [x1, y1] = it.A, [x2, y2] = it.B; let px = -(y2 - y1), py = x2 - x1; const pl = Math.hypot(px, py) || 1; px /= pl; py /= pl;
        const rr = Math.max(...RA.map(P => Math.hypot(P[0] - x1, P[1] - y1)));
        const g = ctx.createLinearGradient((x1 + x2) / 2 - px * rr, (y1 + y2) / 2 - py * rr, (x1 + x2) / 2 + px * rr, (y1 + y2) / 2 + py * rr);
        const lightSide = px * -0.6 + py * -0.8 > 0;
        g.addColorStop(0, css(mixc(base, lightSide ? WHITE : BLACK, lightSide ? 0.3 : 0.45), q.glass ? 0.6 : 1)); g.addColorStop(0.45, css(base, q.glass ? 0.6 : 1)); g.addColorStop(1, css(mixc(base, lightSide ? BLACK : WHITE, lightSide ? 0.45 : 0.3), q.glass ? 0.6 : 1));
        ctx.fillStyle = g; ctx.beginPath(); H.forEach((P, i) => i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1])); ctx.closePath(); ctx.fill();
        const nA = rot(nrm(mul(ax, -1))), endB = nA[2] < 0, R = endB ? RB : RA, nz = Math.abs(nA[2]);
        const capc = q.cap ? hex(q.cap) : mixc(base, WHITE, 0.12 + nz * 0.15);
        ctx.fillStyle = css(mixc(capc, BG, fog), q.glass ? 0.7 : 1); ctx.strokeStyle = css(mixc(base, BLACK, 0.35)); ctx.lineWidth = 0.6;
        ctx.beginPath(); R.forEach((P, i) => i ? ctx.lineTo(P[0], P[1]) : ctx.moveTo(P[0], P[1])); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (q.t === 'p') {
        // a whole thread in three passes, so its joints do not show
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        const Ps = it.Ps, ws = q.rs.map((r, i) => Math.max(0.8, r * 2 * sc * Ps[i][3])), thin = Math.max(...ws) < 2.4, even = q.rs.every(r => r === q.rs[0]);
        const pass = (col, kw, ox, oy) => {
          ctx.strokeStyle = col;
          if (even) { ctx.lineWidth = ws[0] * kw; ctx.beginPath(); Ps.forEach((p, i) => { const x = p[0] + ws[0] * ox, y = p[1] + ws[0] * oy; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
          else for (let i = 1; i < Ps.length; i++) { const w = (ws[i - 1] + ws[i]) / 2; ctx.lineWidth = w * kw; ctx.beginPath(); ctx.moveTo(Ps[i - 1][0] + w * ox, Ps[i - 1][1] + w * oy); ctx.lineTo(Ps[i][0] + w * ox, Ps[i][1] + w * oy); ctx.stroke(); }
        };
        if (thin) { pass(css(base), 1, 0, 0); return; }
        pass(css(mixc(base, BLACK, 0.45)), 1, 0, 0); pass(css(base), 0.74, -0.07, -0.09); pass(css(mixc(base, WHITE, 0.45)), 0.26, -0.2, -0.22);
      } else {
        const [x1, y1, , f1] = it.A, [x2, y2, , f2] = it.B, w = Math.max(0.8, q.r * 2 * sc * (f1 + f2) / 2);
        ctx.lineCap = 'round';
        if (w < 2.4) { ctx.strokeStyle = css(base); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); return; }
        ctx.strokeStyle = css(mixc(base, BLACK, 0.45)); ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
        ctx.strokeStyle = css(base); ctx.lineWidth = w * 0.74; ctx.beginPath(); ctx.moveTo(x1 - w * 0.07, y1 - w * 0.09); ctx.lineTo(x2 - w * 0.07, y2 - w * 0.09); ctx.stroke();
        ctx.strokeStyle = css(mixc(base, WHITE, 0.45)); ctx.lineWidth = w * 0.26; ctx.beginPath(); ctx.moveTo(x1 - w * 0.2, y1 - w * 0.22); ctx.lineTo(x2 - w * 0.2, y2 - w * 0.22); ctx.stroke();
      }
    });
    if (!box) { const vg = ctx.createRadialGradient(CX, CY, RF * 0.78, CX, CY, RF); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.38)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
    const pill = (t, y, font) => { ctx.font = font; const tw = ctx.measureText(t).width + 18; ctx.fillStyle = 'rgba(30,26,22,.82)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(CX - tw / 2, y - 12, tw, 17, 8.5) : ctx.rect(CX - tw / 2, y - 12, tw, 17); ctx.fill(); ctx.fillStyle = '#F3ECE1'; ctx.textAlign = 'center'; ctx.fillText(t, CX, y + 1); };
    // canvas text is not in the page, so translate it here; the title is split at ' · ' so each piece is translated once
    const tr = t => global.MSI18N ? global.MSI18N.T(t) : t;
    pill((opt.title || '3D model').split(' · ').map((t, i) => i ? t : tr(t)).join(' · '), 18, '700 9.5px ui-monospace, Menlo, monospace');
    pill(tr(reduce ? 'Drag to turn' : 'Drag to turn · it turns by itself'), 262, '600 9.5px system-ui, sans-serif');
  }
  function frame() {
    if (!alive || !cv.isConnected) { alive = false; return; }
    if (!dragging && !reduce && Date.now() > idle) yaw += 0.006;
    draw(); raf = requestAnimationFrame(frame);
  }
  const pt = e => [e.clientX, e.clientY];
  cv.addEventListener('pointerdown', e => { dragging = true; last = pt(e); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!dragging) return; const p = pt(e); yaw += (p[0] - last[0]) * 0.012; pitch = Math.max(-1.5, Math.min(1.5, pitch + (p[1] - last[1]) * 0.012)); last = p; if (reduce) draw(); });
  const up = () => { dragging = false; idle = Date.now() + 2500; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); yaw += d[0]; pitch = Math.max(-1.5, Math.min(1.5, pitch + d[1])); idle = Date.now() + 2500; if (reduce) draw(); });
  cv.style.touchAction = 'none';
  size(); draw();
  if (!reduce) raf = requestAnimationFrame(frame);
  const ro = global.ResizeObserver ? new ResizeObserver(() => { size(); draw(); }) : null; if (ro) ro.observe(cv);
  return {
    el: cv,
    setZoom(z) { zoom = z; draw(); },
    view() { return { yaw, pitch }; },
    stop() { alive = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); }
  };
}

global.MS3D = { modelFor, mount, models: M };
})(window);
