/* MicrobeScope drawings, part 3: crop pathogens from the Fieldwise library.
   Built from a small set of shape types (spore shapes, leaf sections, spore bodies,
   nematodes, virus particles) with parameters, so each pathogen keeps its real look. */
(function () {
'use strict';
const { V, rng, H } = MSArt;
const { f1, between, scatter, hy, phialide, tipOf, ball, loose } = H;
const ring = (x, y, r, fill, stroke, w) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" stroke="${stroke}" stroke-width="${w || 1.2}"/>`;
const ell = (x, y, rx, ry, a, fill, stroke, w) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="${fill}" stroke="${stroke}" stroke-width="${w || 1}"/>`;
const bg = c => `<rect x="0" y="0" width="340" height="284" fill="${c}"/>`;
const near = (p, q) => !p || Math.hypot(q[0] - 170, q[1] - 140) < Math.hypot(p[0] - 170, p[1] - 140);
const DARK = '#6B4A2A', DARKS = '#3E2A16', OLIVE = '#8A7A4A';

/* ---------- One spore of any shape ----------
   l length, h half-width (px); prof: cyl | fus | obclav | needle | ellip | pear | curv3 | beak | kidney
   bend: curvature; septa: number of cross-walls; mur: add a few lengthwise walls; fill: colour or 'fh' (clear, stains) */
const PROF = {
  cyl: t => { const e = Math.min(1, Math.min(t, 1 - t) / 0.14); return Math.sqrt(1 - (1 - e) * (1 - e)); },
  fus: t => Math.pow(Math.sin(Math.PI * t), 0.75),
  falc: t => Math.pow(Math.min(1, 2.2 * Math.sin(Math.PI * t)), 0.9),
  fusr: t => Math.pow(Math.sin(Math.PI * t), 0.45),
  ellip: t => Math.sqrt(Math.max(0, 1 - (2 * t - 1) * (2 * t - 1))),
  obclav: t => { const e = Math.min(1, t / 0.12); return Math.sqrt(1 - (1 - e) * (1 - e)) * (1 - 0.72 * t) * (t > 0.96 ? Math.sqrt((1 - t) / 0.04) : 1); },
  needle: t => { const e = Math.min(1, t / 0.06); return Math.sqrt(1 - (1 - e) * (1 - e)) * (1 - 0.8 * t) * (t > 0.97 ? Math.sqrt((1 - t) / 0.03) : 1); },
  pear: t => Math.sqrt(Math.max(0, 1 - (2 * t - 1) * (2 * t - 1))) * (0.45 + 0.65 * t),
  curv3: t => Math.pow(Math.sin(Math.PI * t), 0.7) * (1 + 0.35 * Math.exp(-Math.pow((t - 0.58) / 0.12, 2))),
  beak: t => t < 0.62 ? Math.sqrt(Math.max(0, 1 - Math.pow((t - 0.31) / 0.31, 2))) * 1 : 0.18 * (t > 0.97 ? Math.sqrt((1 - t) / 0.03) : 1) + 0.7 * Math.max(0, 0.7 - t) ,
  kidney: t => Math.sqrt(Math.max(0, 1 - (2 * t - 1) * (2 * t - 1)))
};
function spore(x, y, a, l, h, o = {}) {
  const prof = PROF[o.prof || 'ellip'], bend = o.bend || 0, N = 22, top = [], bot = [];
  for (let i = 0; i <= N; i++) { const t = i / N, c = -bend * 4 * t * (1 - t) * l, w = h * prof(t); top.push([t * l - l / 2, c - w]); bot.push([t * l - l / 2, c + w]); }
  const pts = top.concat(bot.reverse());
  const d = 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L') + 'Z';
  const fill = o.fill || 'fh', cls = fill === 'fh' ? ' class="fh"' : ` fill="${fill}" stroke="${o.stroke || DARKS}" stroke-width="${o.sw || 1}"`;
  let s = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)})"><path d="${d}"${cls}/>`;
  const sc = fill === 'fh' ? 'stroke="#8E8A70" class="fhs" style="stroke-width:.9px"' : `stroke="${o.stroke || DARKS}" stroke-width="1"`;
  const n = o.septa || 0;
  for (let k = 1; k <= n; k++) { const t = o.septAt ? o.septAt[k - 1] : k / (n + 1), c = -bend * 4 * t * (1 - t) * l, w = h * prof(t) * 0.95; s += `<path d="M${f1(t * l - l / 2)} ${f1(c - w)}V${f1(c + w)}" ${sc} fill="none"/>`; }
  if (o.mur) for (let k = 1; k < n; k += 2) { const t = (k + 0.5) / (n + 1), c = -bend * 4 * t * (1 - t) * l, w = h * prof(t) * 0.8; s += `<path d="M${f1(t * l - l / 2 - 3)} ${f1(c)}h6" ${sc}/>`; }
  if (o.warts) for (let k = 0; k < 14; k++) { const t = (k + 0.5) / 14, c = -bend * 4 * t * (1 - t) * l, w = h * prof(t); s += `<circle cx="${f1(t * l - l / 2)}" cy="${f1(c - w)}" r="1" fill="${o.stroke || DARKS}"/><circle cx="${f1(t * l - l / 2)}" cy="${f1(c + w)}" r="1" fill="${o.stroke || DARKS}"/>`; }
  if (o.app) s += `<path d="M${f1(l / 2)} 0c6 -4 10 -2 14 -8M${f1(l / 2)} 0c6 3 10 6 13 2M${f1(-l / 2)} 0l-9 1" stroke="#8E8A70" stroke-width="1" fill="none"/>`;
  if (o.sheath) s = s.replace('<path', `<ellipse rx="${f1(l / 2 + 3)}" ry="${f1(h + 3)}" fill="rgba(255,255,255,.55)" stroke="#B9B39C" stroke-width=".8" stroke-dasharray="2 2"/><path`);
  return s + '</g>';
}
const spores = (n, seed, box, fn) => { const r = rng(seed); let s = '', a = null; scatter(n, 26, 22, r, box).forEach(([x, y]) => { if (near(a, [x, y])) a = [x, y]; s += fn(x, y, between(r, 0, 180), r); }); return { s, a }; };

/* ---------- Plant tissue backdrops ---------- */
// Leaf cross-section: upper band of cells at y, with stomata at given x positions (opening up).
function leafSec(y, stomata = [], col = '#C9DCA8') {
  let s = `<path d="M0 ${y}H340V284H0Z" fill="#DDE8C8"/>`;
  for (let x = -10; x < 350; x += 22) { if (stomata.some(sx => Math.abs(sx - x - 11) < 14)) continue; s += `<rect x="${x + 1}" y="${y + 1}" width="20" height="16" rx="4" fill="${col}" stroke="#8FA86A" stroke-width="1"/>`; }
  stomata.forEach(sx => s += `<path d="M${sx - 13} ${y + 1}c4 0 9 4 11 15h-11ZM${sx + 13} ${y + 1}c-4 0-9 4-11 15h11Z" fill="#AFC98A" stroke="#7C9658"/>`);
  for (let x = 0; x < 350; x += 18) s += `<rect x="${x + 1}" y="${y + 20}" width="12" height="30" rx="5" fill="#BFD69A" stroke="#8FA86A" stroke-width=".8"/>`;
  return s;
}
const bark = y => `<path d="M0 ${y}H340V284H0Z" fill="#B59A72"/>` + Array.from({ length: 16 }, (_, i) => `<path d="M${i * 22} ${y + 4}h18" stroke="#8A7050" stroke-width="2"/>`).join('');

/* ========== OOMYCETES ========== */
/* Sporangia on branched stalks. pap: pap | semi | non; shape: lemon | ovoid | globose;
   leaf: stalks come out of a leaf; prolif: new sporangium grows through the empty one; chlamy: resting spores. */
V.fwSporangia = (o = {}) => () => {
  const r = rng(o.seed || 3), papH = { pap: 6, semi: 3, non: 0 }[o.pap || 'pap'];
  let s = '', labs = [];
  const sp = (x, y, a, sc) => { const w = o.shape === 'globose' ? 18 : 16, hh = o.shape === 'globose' ? 18 : 23; let g = `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a)}) scale(${sc || 1})">`;
    g += o.shape === 'globose' ? `<circle cy="${-hh + 4}" r="${w}" class="fh"/>` : `<path class="fh" d="M0 ${-hh * 2}C${w * 0.8} ${-hh * 2} ${w} ${-hh * 1.2} ${w} ${-hh * 0.8}C${w} ${-hh * 0.2} ${w * 0.5} 0 0 0C${-w * 0.5} 0 ${-w} ${-hh * 0.2} ${-w} ${-hh * 0.8}C${-w} ${-hh * 1.2} ${-w * 0.8} ${-hh * 2} 0 ${-hh * 2}Z"/>`;
    const ty = o.shape === 'globose' ? -hh + 4 - w : -hh * 2;
    if (papH) g += `<path d="M-6 ${ty + 1}C-5 ${ty - papH} 5 ${ty - papH} 6 ${ty + 1}Z" fill="#F7F4EA" stroke="#8E8A70" stroke-width="1"/>`;
    if (o.prolif) g += `<path d="M0 0V${ty + 10}" class="fhs" stroke-width="2"/><ellipse cy="${ty + 14}" rx="${w * 0.5}" ry="${w * 0.6}" fill="none" stroke="#8E8A70" stroke-dasharray="2 2"/>`;
    if (o.pedicel) g += `<path d="M0 0v6" class="fhs" stroke-width="1.6"/>`;
    return g + '</g>'; };
  if (o.leaf) {
    s += leafSec(214, [110, 220]);
    s += hy('M110 214C108 180 112 150 106 120M106 150C90 136 84 120 80 100M220 214C224 180 218 150 228 116M224 160C244 150 252 132 258 112', 3);
    [[106, 120, 0], [80, 100, -20], [228, 116, 10], [258, 112, 24], [170, 70, 0]].forEach(([x, y, a], i) => { if (i === 4) s += hy('M106 150C130 120 160 104 170 70', 2.6); s += sp(x, y, a, 0.85); if (o.sympodial) s += `<circle cx="${f1(x)}" cy="${f1(y + 18)}" r="3.2" class="fh"/>`; });
    labs.push([106, 92, 'Sporangium'], [220, 196, 'Stalks grow out through a leaf pore (stoma)']);
    if (o.sympodial) labs.push([106, 138, 'Swelling where each spore stalk restarts']);
  } else {
    s += hy('M24 214C90 200 150 226 220 206S300 196 324 204', 4) + hy('M120 210C126 180 112 150 128 120M128 150C150 140 160 120 176 104M230 206C236 176 222 150 240 128', 3.4);
    s += sp(128, 116, 0) + sp(178, 102, 28) + sp(240, 124, -8);
    labs.push([128, 88, o.shape === 'globose' ? 'Round sporangium' : o.shape === 'ovoid' ? 'Egg-shaped sporangium' : 'Lemon-shaped sporangium']);
    if (papH) labs.push([128, 66, papH > 4 ? 'Cap (papilla) where it opens' : 'Low cap where it opens']);
    if (o.prolif) labs.push([240, 112, 'New sporangium growing through the old one']);
  }
  if (o.chlamy) { s += ring(74, 150, 15, '#E2DDC4', '#8E8A70', 3); labs.push([74, 150, 'Thick-walled resting spore']); }
  if (o.oospore) { s += ring(276, 172, 15, '#EAE5D2', '#8E8A70', 1.4) + ring(276, 172, 10.5, '#D9CFA8', '#7C6A3E', 2.4); labs.push([276, 172, 'Oospore: survives in soil and debris']); }
  return { field: s, labels: labs, px: o.px || 2.2, modes: ['natural', 'cotton'] };
};
/* Downy mildews: tree-like spore stalks out of a leaf pore. */
V.fwDowny = (o = {}) => () => {
  const t = o.t || 'dich', col = o.col || '#D9D2C2';
  let s = leafSec(214, [170]), tips = [];
  const branch = (x, y, a, len, depth) => {
    const [x2, y2] = tipOf(x, y, a, len);
    s += `<path d="M${f1(x)} ${f1(y)}L${f1(x2)} ${f1(y2)}" class="fhs" stroke-width="${f1(1.2 + depth * 0.9)}"/>`;
    if (depth === 0) { tips.push([x2, y2, a]); return; }
    const spread = t === 'stout' ? 34 : t === 'mono' ? 30 : 26;
    branch(x2, y2, a - spread, len * (t === 'stout' ? 0.45 : 0.66), depth - 1);
    branch(x2, y2, a + spread, len * (t === 'stout' ? 0.45 : 0.66), depth - 1);
  };
  s += `<path d="M170 222V${t === 'stout' ? 130 : 170}" class="fhs" stroke-width="5"/>`;
  if (t === 'stout') { [-60, -80, -100, -120].forEach(a => branch(170, 130, a, 24, 2)); }
  else branch(170, 170, -90, t === 'mono' ? 40 : 34, t === 'mono' ? 3 : 4);
  tips.forEach(([x, y, a], i) => {
    if (t === 'bremia') s += ell(x, y, 5, 2.4, a + 90, '#F2EEE2', '#8E8A70') + [0, 1, 2].map(k => { const [px2, py2] = tipOf(x, y, a - 50 + k * 50, 6); return `<path d="M${f1(x)} ${f1(y)}L${f1(px2)} ${f1(py2)}" class="fhs" stroke-width="1"/>` + ell(...tipOf(x, y, a - 50 + k * 50, 11), 4.5, 4, 0, '#F2EEE2', '#8E8A70', 0.8); }).join('');
    else { if (t === 'dich') { const [cx, cy] = tipOf(x, y, a + 40, 5); s += `<path d="M${f1(x)} ${f1(y)}Q${f1(cx)} ${f1(cy - 2)} ${f1(cx + 2)} ${f1(cy)}" class="fhs" stroke-width="1"/>`; } const [sx, sy] = tipOf(x, y, a, 8); s += ell(sx, sy, t === 'stout' ? 7 : 6.5, t === 'stout' ? 5 : 5, a, col, '#7A705A', 0.9); }
  });
  s += loose(7, null, col, 5, 6, [40, 30, 300, 90]);
  const labs = [[170, 196, 'Spore stalk grows out through a leaf pore'], [tips[0][0], tips[0][1] - 6, t === 'bremia' ? 'Disc-shaped tips, each with spores' : 'Spore (sporangium) on a branch tip']];
  if (t === 'dich' || t === 'mono') labs.push([170, 150, t === 'dich' ? 'Branches fork again and again' : 'Branches fork, tips stay short']);
  return { field: s, labels: labs, px: o.px || 2.2, modes: ['natural', 'cotton'], note: 'Seen on the underside of the leaf, where the downy growth shows.' };
};
/* White rusts: chains of round spores under the skin, which bursts open. */
V.fwWhiteRust = (o = {}) => () => {
  let s = `<path d="M0 214H340V284H0Z" fill="#DDE8C8"/>`;
  s += `<path d="M0 120H70C90 120 100 90 170 86C240 90 250 120 270 120H340" fill="none" stroke="#8FA86A" stroke-width="10"/><path d="M152 87l10 -10 8 14" fill="#DDE8C8" stroke="#8FA86A" stroke-width="4"/>`;
  for (let x = 92; x <= 248; x += 13) { const top = 98 + Math.pow((x - 170) / 80, 2) * 20; s += `<path d="M${x} 214V190" class="fhs" stroke-width="5"/>`; for (let y = 186; y > top; y -= 11) s += ring(x, y, 5.6, '#F4F1E6', '#9E9880', 1); }
  for (let x = 0; x < 340; x += 22) s += `<rect x="${x}" y="214" width="20" height="18" rx="4" fill="#C9DCA8" stroke="#8FA86A"/>`;
  if (o.oospore) s += ring(56, 176, 14, '#B58A4A', '#6B4A20', 2) + Array.from({ length: 16 }, (_, k) => { const [x, y] = tipOf(56, 176, k * 22.5, 14); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="2" fill="#6B4A20"/>`; }).join('');
  const labs = [[170, 150, 'Chains of white spores pushing up'], [160, 82, 'Leaf skin splits open: white blister'], [104, 204, 'Club-shaped spore stalks']];
  if (o.oospore) labs.push([56, 176, 'Warty resting spore (oospore)']);
  return { field: s, labels: labs, px: 2.4, modes: ['natural', 'cotton'] };
};

/* ========== TRUE FUNGI ON LEAVES ========== */
/* Powdery mildews: t chain | fibrosin | single | endo (stalks come out of leaf pores) */
V.fwPowdery = (o = {}) => () => {
  const t = o.t || 'chain';
  let s = leafSec(206, t === 'endo' ? [110, 230] : []), labs = [];
  if (t !== 'endo') s += hy('M20 204C100 200 200 208 320 202', 2.6) + hy('M60 203C120 194 140 210 200 200', 2);
  const stalks = t === 'endo' ? [[110, 210], [230, 210]] : [[90, 202], [170, 204], [250, 202]];
  stalks.forEach(([x, y], i) => {
    const h = t === 'endo' ? 70 : 46;
    s += `<path d="M${x} ${y}V${y - h}" class="fhs" stroke-width="5"/>`;
    const n = t === 'single' ? 1 : t === 'endo' ? 1 : 4;
    for (let k = 0; k < n; k++) {
      const cy = y - h - 10 - k * 19;
      if (t === 'endo') s += spore(x, y - h - 20, 90, 40, 8, { prof: 'fus' });
      else s += ell(x, cy, 7, 10, 0, '#F4F1E6', '#9E9880', 1.1) + (t === 'fibrosin' ? `<circle cx="${x - 2}" cy="${cy - 2}" r="1.6" fill="#B9B39C"/><circle cx="${x + 2}" cy="${cy + 2}" r="1.3" fill="#B9B39C"/>` : '');
    }
  });
  s += loose(6, null, '#F4F1E6', 6, 9, [40, 30, 300, 80]);
  if (t === 'endo') labs.push([110, 196, 'Stalk comes out through a leaf pore'], [110, 120, 'Long, pointed spore']);
  else labs.push([90, 150, t === 'single' ? 'One spore on each upright stalk' : 'Chain of barrel-shaped spores'], [170, 200, 'Threads on the leaf surface (powdery layer)']);
  if (t === 'fibrosin') labs.push([250, 112, 'Small grains (fibrosin bodies) inside']);
  return { field: s, labels: labs, px: 2.4, modes: ['natural', 'cotton'], note: 'Powdery mildews live on the surface of the leaf, feeding through small pegs into the skin cells.' };
};
/* Rusts: t round | hemileia | puccinia | uromyces */
V.fwRust = (o = {}) => () => {
  const t = o.t || 'round', col = o.col || '#E0A040', r = rng(o.seed || 5);
  let s = leafSec(200, [], '#C9DCA8');
  s += `<path d="M110 200C120 176 150 166 170 166S220 176 230 200Z" fill="${col}" opacity=".55"/>`;
  for (let x = 120; x <= 220; x += 10) s += `<path d="M${x} 206V194" stroke="#C9A06A" stroke-width="2"/>` + (t === 'hemileia' ? '' : ring(x, 186 - Math.abs(x - 170) * 0.15, 6, col, '#9C6418', 1));
  s += `<path d="M104 200l6-8M236 200l-6-8" stroke="#8FA86A" stroke-width="4"/>`;
  let a = null, ta = null;
  scatter(10, 30, 22, r, [50, 30, 290, 150]).forEach(([x, y], i) => {
    if (near(a, [x, y])) a = [x, y];
    const ang = between(r, 0, 180);
    if (t === 'hemileia') { s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})"><path d="M-14 4C-14 -10 14 -10 14 4C8 0 -8 0 -14 4Z" fill="${col}" stroke="#9C6418" stroke-width="1.2"/>` + [-9, -5, -1, 3, 7].map(k => `<circle cx="${k}" cy="-6" r="1.2" fill="#9C6418"/>`).join('') + '</g>'; }
    else if ((t === 'puccinia' || t === 'uromyces') && i < 3) { if (!ta) ta = [x, y]; s += spore(x, y, ang, t === 'puccinia' ? 36 : 26, 9, { prof: t === 'puccinia' ? 'cyl' : 'pear', fill: '#6B3A1A', septa: t === 'puccinia' ? 1 : 0 }) + `<path d="M${f1(x)} ${f1(y)}" />`; }
    else { s += ell(x, y, 10, 8, ang, col, '#9C6418', 1.2); for (let k = 0; k < 9; k++) { const [px2, py2] = tipOf(x, y, k * 40, 7); s += `<circle cx="${f1(px2)}" cy="${f1(py2)}" r=".9" fill="#9C6418"/>`; } }
  });
  const labs = [[170, 180, 'Rust pustule bursting through the leaf skin'], [a[0], a[1], t === 'hemileia' ? 'Kidney-shaped spore, warty on one side' : 'Orange spore with tiny spines']];
  if (ta) labs.push([ta[0], ta[1], t === 'puccinia' ? 'Dark two-celled resting spore' : 'Dark one-celled resting spore']);
  return { field: s, labels: labs, px: 2.6, modes: ['natural'], note: 'Rust spores are coloured, so they keep their colour in any stain.' };
};
/* Smuts: dark round spores; whip (sugarcane) or false smut ball (rice) as a field view */
V.fwSmutSpores = (o = {}) => () => {
  const col = o.col || '#4A3A2A'; const sp = spores(22, o.seed || 4, [40, 30, 300, 250], (x, y, a, r) => { let g = ring(x, y, o.small ? 4.5 : 7, col, '#1E1610', 1); if (o.warty) for (let k = 0; k < 8; k++) { const [px2, py2] = tipOf(x, y, k * 45 + a, o.small ? 4.5 : 7); g += `<circle cx="${f1(px2)}" cy="${f1(py2)}" r="1" fill="#1E1610"/>`; } return g; });
  return { field: sp.s, labels: [[sp.a[0], sp.a[1], o.label || 'Dark, round, thick-walled spore']], px: o.px || 2.8, modes: ['natural'] };
};

/* Cercospora group: a tuft of stalks out of a leaf pore, with long spores.
   t needle (clear, very long, many walls) | cyl (pale olive, cylindrical) | obclav (olive, club-shaped) | fulvia (chains of short spores) | asper (warty pear spores) */
V.fwCerco = (o = {}) => () => {
  const t = o.t || 'needle', dark = o.dark !== false, sc = dark ? OLIVE : '#B9B08A';
  let s = leafSec(206, [170]);
  s += `<path d="M150 206C150 196 190 196 190 206Z" fill="${dark ? '#5A4A2A' : '#A89A6A'}"/>`;
  const ang = [-130, -112, -96, -84, -68, -52];
  const tips = ang.map((a, i) => { const len = 34 + (i % 3) * 8; const [x, y] = tipOf(170, 200, a, len); s += `<path d="M170 200Q${f1((170 + x) / 2 + (i % 2 ? 4 : -4))} ${f1((200 + y) / 2)} ${f1(x)} ${f1(y)}" stroke="${sc}" stroke-width="4" fill="none" stroke-linecap="round"/>`; if (o.geniculate) s += `<circle cx="${f1((170 + x) / 2)}" cy="${f1((200 + y) / 2)}" r="2" fill="${sc}"/>`; return [x, y, a]; });
  const sp = { needle: (x, y, a) => spore(x, y, a, 88, 3.2, { prof: 'needle', septa: 8 }), cyl: (x, y, a) => spore(x, y, a, 60, 3.4, { prof: 'cyl', septa: 5, fill: '#D9D0A8', stroke: '#8A7A4A', bend: 0.05 }), obclav: (x, y, a) => spore(x, y, a, 58, 5, { prof: 'obclav', septa: 5, fill: '#B9A060', stroke: '#6A5A2A' }), fulvia: (x, y, a) => spore(x, y, a, 22, 5, { prof: 'cyl', septa: 1, fill: '#9A8A5A', stroke: '#5A4A2A' }), asper: (x, y, a) => spore(x, y, a, 22, 7, { prof: 'pear', septa: 1, fill: '#8A6A3A', stroke: '#4A3A1A', warts: true }) }[t];
  tips.slice(0, 3).forEach(([x, y, a]) => { const L = t === 'needle' ? 88 : t === 'cyl' ? 60 : t === 'obclav' ? 58 : 22; const [cx, cy] = tipOf(x, y, a, L / 2 + 1); s += sp(cx, cy, a + 180); if (t === 'fulvia') { const [c2x, c2y] = tipOf(x, y, a, L * 1.5 + 2); s += sp(c2x, c2y, a + 180); } });
  const r = rng(o.seed || 7); let a = null;
  scatter(5, 50, 24, r, [40, 26, 300, 100]).forEach(([x, y]) => { if (near(a, [x, y])) a = [x, y]; s += sp(x, y, between(r, -30, 30)); });
  const L = { needle: 'Long, thin, clear spore with many cross-walls', cyl: 'Pale, worm-shaped spore with cross-walls', obclav: 'Club-shaped olive spore', fulvia: 'Short spores in chains', asper: 'Warty, pear-shaped dark spore' }[t];
  return { field: s, labels: [[170, 196, 'Tuft of spore stalks out of a leaf pore'], [a[0], a[1], L]], px: o.px || 2.2, modes: ['natural', 'cotton'], note: 'Scraped from the centre of a leaf spot.' };
};

/* Dark-spored and other mould fungi: conidia on stalks plus freed conidia.
   t: alternaria | stemphylium | bipolaris | exserohilum | curvularia | corynespora | nigrospora | cladosporium | pyricularia | cordana | pestalo | sarocladium | choanephora | glioceph | nalanthamala | elsinoe */
const DEMA = {
  alternaria: { make: (x, y, a) => spore(x, y, a, 46, 9, { prof: 'beak', septa: 5, mur: true, fill: '#9A7240', stroke: '#4E3416' }), L: 46, chain: 3, label: 'Club-shaped brown spore with cross- and lengthwise walls and a beak', stalk: '#7A5A30' },
  stemphylium: { make: (x, y, a) => spore(x, y, a, 30, 11, { prof: 'ellip', septa: 3, mur: true, fill: '#8A6A3A', stroke: '#4E3416' }), L: 30, chain: 1, label: 'Brick-like spore with cross- and lengthwise walls', stalk: '#7A5A30', swollen: true },
  bipolaris: { make: (x, y, a) => spore(x, y, a, 62, 8, { prof: 'fusr', septa: 7, bend: 0.03, fill: '#8A6A3A', stroke: '#4E3416' }), L: 62, chain: 1, label: 'Curved, dark spore with many cross-walls', stalk: '#5A4220', knee: true },
  exserohilum: { make: (x, y, a) => spore(x, y, a, 84, 8, { prof: 'fusr', septa: 7, bend: 0.015, fill: '#9A7A4A', stroke: '#4E3416' }) + `<circle cx="${f1(tipOf(x, y, a + 180, 43)[0])}" cy="${f1(tipOf(x, y, a + 180, 43)[1])}" r="2.4" fill="#4E3416"/>`, L: 84, chain: 1, label: 'Long spore with a sticking-out scar (hilum) at the base', stalk: '#5A4220', knee: true },
  curvularia: { make: (x, y, a) => spore(x, y, a, 36, 7, { prof: 'curv3', septa: 3, bend: 0.12, fill: '#8A6A3A', stroke: '#4E3416' }), L: 36, chain: 1, label: 'Bent spore: the third cell is bigger and darker', stalk: '#5A4220', knee: true },
  corynespora: { make: (x, y, a) => spore(x, y, a, 80, 7, { prof: 'obclav', septa: 9, fill: '#A88A5A', stroke: '#5A4220' }), L: 80, chain: 2, label: 'Long, club-shaped spore, often in short chains', stalk: '#6A5230' },
  nigrospora: { make: (x, y, a) => ring(x, y, 8, '#1E1A16', '#000') + ell(x, y + 9, 7, 3, 0, '#E6E0CC', '#8E8A70', 0.8), L: 18, chain: 1, label: 'Shiny black round spore on a flat bubble', stalk: '#B9B39C' },
  cladosporium: { make: (x, y, a) => spore(x, y, a, 14, 4.5, { prof: 'ellip', fill: '#8A8050', stroke: '#4E4420' }), L: 14, chain: 4, label: 'Small olive spores in branching chains', stalk: '#6A6030' },
  pyricularia: { make: (x, y, a) => spore(x, y, a, 26, 8, { prof: 'pear', septa: 2, fill: 'fh' }), L: 26, chain: 1, label: 'Pear-shaped spore with two cross-walls', stalk: '#B9B39C', knee: true },
  cordana: { make: (x, y, a) => spore(x, y, a, 20, 7, { prof: 'pear', septa: 1, fill: '#C9B98A', stroke: '#6A5A2A' }), L: 20, chain: 1, label: 'Pear-shaped two-celled spore', stalk: '#7A6A40', knee: true },
  pestalo: { make: (x, y, a) => spore(x, y, a, 26, 6, { prof: 'fus', septa: 4, fill: '#8A6A3A', stroke: '#4E3416', app: true }), L: 26, chain: 1, label: 'Five-celled spore: dark middle, clear ends, hair-like tips', stalk: '#B9B39C' },
  sarocladium: { make: (x, y, a) => spore(x, y, a, 9, 2.6, { prof: 'cyl' }), L: 9, chain: 1, head: true, label: 'Tiny clear spores on simple bottle-shaped stalks', stalk: '#B9B39C' },
  elsinoe: { make: (x, y, a) => spore(x, y, a, 8, 2.8, { prof: 'ellip' }), L: 8, chain: 1, head: true, label: 'Tiny clear spores from a scab', stalk: '#B9B39C' }
};
V.fwDema = (o = {}) => () => {
  const D = DEMA[o.t || 'alternaria'];
  let s = hy('M20 236C90 226 200 244 320 230', 3.4), labs = [];
  const stalks = [[100, 234, -84], [178, 236, -95], [252, 232, -78]];
  stalks.forEach(([x, y, a], i) => {
    const len = 70 + i * 6, pts = [[x, y]];
    let cx = x, cy = y;
    for (let k = 1; k <= 4; k++) { const aa = a + (D.knee ? (k % 2 ? 14 : -14) : 0); [cx, cy] = tipOf(cx, cy, aa, len / 4); pts.push([cx, cy]); }
    s += `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" stroke="${D.stalk}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    if (D.knee) pts.slice(1, -1).forEach(p => s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.2" fill="${D.stalk}"/>`);
    if (D.swollen) s += ring(cx, cy, 4, D.stalk, '#4E3416');
    let tx = cx, ty = cy;
    if (D.head) s += ball(cx, cy - 7, 8, '#F2EEE2', 8, 3 + i);
    for (let k = 0; k < (o.chain || D.chain); k++) { const [mx, my] = tipOf(tx, ty, a, D.L / 2 + 1.5); s += D.make(mx, my, a + 180); [tx, ty] = tipOf(tx, ty, a, D.L + 3); if (o.t === 'cladosporium' && k === 1) { const [bx, by] = tipOf(tx, ty, a + 35, 9); s += D.make(bx, by, a + 215); } }
    if (i === 1) labs.push([pts[2][0], pts[2][1], D.knee ? 'Spore stalk, bent at each spore scar' : 'Spore stalk']);
  });
  const r = rng(o.seed || 11); let a = null;
  scatter(D.head ? 12 : 5, D.L + 10, 26, r, [44, 26, 296, 110]).forEach(([x, y]) => { if (near(a, [x, y])) a = [x, y]; s += D.make(x, y, between(r, -40, 40)); });
  labs.unshift([a[0], a[1], D.label]);
  return { field: s, labels: labs, px: o.px || 2.6, modes: ['natural', 'cotton'] };
};

/* Spore bodies sunk in tissue: flask-shaped pycnidia (or a cushion for scab fungi), with their spores.
   t: phomopsis | phyllosticta | septoria | stagono | neoscyt | macrophomina | sooty */
const PYC = {
  phomopsis: { a: (x, y, an) => spore(x, y, an, 14, 3, { prof: 'fus' }), b: (x, y, an) => `<path d="M${f1(x - 11)} ${f1(y)}C${f1(x - 2)} ${f1(y - 2)} ${f1(x + 8)} ${f1(y)} ${f1(x + 11)} ${f1(y + 5)}" class="fhs" stroke-width="1.4" fill="none" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"/>`, la: 'Spindle-shaped spore (alpha)', lb: 'Thread-like hooked spore (beta)' },
  phyllosticta: { a: (x, y, an) => spore(x, y, an, 14, 6, { prof: 'ellip', sheath: true }) + (() => { const [ax, ay] = tipOf(x, y, an, 8); const [bx, by] = tipOf(x, y, an, 16); return `<path d="M${f1(ax)} ${f1(ay)}L${f1(bx)} ${f1(by)}" stroke="#8E8A70" stroke-width="1"/>`; })(), la: 'Oval spore in a slime coat, with a short tail' },
  septoria: { a: (x, y, an) => spore(x, y, an, 64, 1.8, { prof: 'cyl', septa: 3, bend: 0.06 }), la: 'Thread-like spore with cross-walls' },
  stagono: { a: (x, y, an) => spore(x, y, an, 12, 3.2, { prof: 'cyl', septa: 1 }), la: 'Small cylindrical spore, 0–1 cross-wall' },
  neoscyt: { a: (x, y, an) => [0, 1, 2, 3].map(k => { const [cx, cy] = tipOf(x, y, an, k * 9 - 13); return `<rect x="${f1(cx - 4)}" y="${f1(cy - 3)}" width="8" height="6" rx="1.5" fill="${k % 2 ? '#5A4220' : '#9A7A4A'}" stroke="#3E2A16" stroke-width=".8" transform="rotate(${f1(an)} ${f1(cx)} ${f1(cy)})"/>`; }).join(''), la: 'Chain of dark, box-shaped spores (arthroconidia)' },
  dolabra: { a: (x, y, an) => spore(x, y, an, 60, 2.2, { prof: 'fus', septa: 5, bend: 0.05 }), la: 'Long, thin spore (ascospore)' },
  macrophomina: { a: (x, y, an) => { const r = rng(x); let g = ''; for (let k = 0; k < 14; k++) g += `<circle cx="${f1(x + between(r, -9, 9))}" cy="${f1(y + between(r, -7, 7))}" r="${f1(between(r, 2.4, 4))}" fill="#1E1A16"/>`; return g; }, la: 'Tiny black resting bodies (microsclerotia)' }
};
V.fwPycnid = (o = {}) => () => {
  const P = PYC[o.t || 'phomopsis'];
  let s = bg('#E9E2CC') + (o.host === 'bark' ? bark(150) : leafSec(150, [], '#C9DCA8'));
  s += `<path d="M120 152C108 182 124 214 170 216S232 182 220 152C214 140 196 134 184 128V116H156V128C144 134 126 140 120 152Z" fill="#5A4220" stroke="#2E2010" stroke-width="2"/><path d="M130 158C124 182 136 204 170 206S216 182 210 158C204 146 190 142 170 142S136 146 130 158Z" fill="#F0E8D0"/>`;
  const r = rng(o.seed || 13);
  for (let k = 0; k < 18; k++) s += (P.b && k % 3 === 0 ? P.b : P.a)(between(r, 138, 202), between(r, 152, 198), between(r, 0, 180));
  s += `<path d="M162 116C150 96 190 96 178 116Z" fill="#F0E8D0" opacity=".9"/>`;
  let a = null, b = null;
  scatter(7, 34, 24, r, [50, 28, 290, 96]).forEach(([x, y], i) => { if (P.b && i % 3 === 0) { if (!b) b = [x, y]; s += P.b(x, y, between(r, 0, 180)); } else { if (near(a, [x, y])) a = [x, y]; s += P.a(x, y, between(r, 0, 180)); } });
  const labs = [[170, 180, 'Flask-shaped spore body (pycnidium) sunk in the tissue'], [170, 108, 'Spores ooze out of the opening'], [a[0], a[1], P.la]];
  if (b) labs.push([b[0], b[1], P.lb]);
  return { field: s, labels: labs, px: o.px || 2, modes: ['natural', 'cotton'], note: o.t === 'macrophomina' ? 'Charcoal rot: a split stem looks as if dusted with soot from millions of microsclerotia.' : 'Section through a spot. With a hand lens the spore bodies show as tiny black dots.' };
};

/* Colletotrichum, adjustable: shape cyl | falcate; setae on/off */
V.fwColleto = (o = {}) => () => {
  let s = bg('#F1EEE2') + `<path d="M0 216H340V284H0Z" fill="#C9B98E"/><path d="M0 216H340" stroke="#8A7A50" stroke-width="3"/><path d="M70 216C90 186 250 186 270 216Z" fill="#E3D8B4" stroke="#8A7A50" stroke-width="1.4"/>`;
  for (let x = 92; x <= 248; x += 9) s += phialide(x, 208, -90, 12, 4, 1.4);
  if (o.setae !== false) [[86, -112], [108, -100], [234, -80], [256, -68]].forEach(([x, a]) => { const [tx, ty] = tipOf(x, 212, a, 92); s += `<path d="M${x} 212L${f1(tx)} ${f1(ty)}" stroke="#3A2A1A" stroke-width="5" stroke-linecap="round"/>`; });
  const r = rng(o.seed || 9);
  for (let i = 0; i < 26; i++) { const x = between(r, 100, 240), y = between(r, 150, 190), a = between(r, -40, 40); s += o.shape === 'falcate' ? spore(x, y, a, 22, 2.6, { prof: 'falc', bend: 0.14 }) : spore(x, y, a, 15, 3, { prof: 'cyl', fill: '#F6E1C8', stroke: '#A88A6A' }); }
  const labs = [[170, 170, o.shape === 'falcate' ? 'Sickle-shaped spores' : 'Rod-shaped spores (pink-orange ooze)'], [170, 202, 'Spore bed (acervulus) bursting through the skin']];
  if (o.setae !== false) labs.push([100, 150, 'Dark bristle (seta)']);
  return { field: s, labels: labs, px: 3, modes: ['natural'], note: 'Section through a spot on a fruit, leaf or stem.' };
};
/* Fusarium, adjustable: micro head | chain | none; macro size; poly (stalks with several openings) */
V.fwFus = (o = {}) => () => {
  const r = rng(o.seed || 12), ml = o.ml || 52;
  let s = hy('M24 226C90 212 160 236 230 218S300 212 324 220', 3.2);
  const micro = o.micro || 'head';
  [[120, 222, -96], [210, 222, -84]].forEach(([x, y, a], i) => {
    const [tx, ty] = tipOf(x, y, a, micro === 'chain' ? 30 : 22);
    s += phialide(x, y, a, micro === 'chain' ? 30 : 22, 4, 1.2);
    if (o.poly && i === 1) s += phialide(...tipOf(x, y, a, 14), a - 40, 12, 3, 1);
    if (micro === 'head') s += ball(tx, ty - 8, 9, '#EFEADA', 7, 3 + i);
    else if (micro === 'chain') for (let k = 0; k < 7; k++) s += spore(...tipOf(tx, ty, a, 6 + k * 10.5), a, 10, 3.2, { prof: 'ellip' });
  });
  const macro = (x, y, a) => spore(x, y, a, ml, 3.6, { prof: 'falc', bend: 0.13, septa: o.ms || 4 });
  let ma = null;
  scatter(5, ml * 0.8, 24, r, [50, 30, 290, 120]).forEach(([x, y]) => { if (near(ma, [x, y])) ma = [x, y]; s += macro(x, y, between(r, -30, 30)); });
  if (micro !== 'none') s += scatter(7, 18, 22, r, [60, 120, 280, 170]).map(([x, y]) => spore(x, y, between(r, 0, 180), 10, 3, { prof: 'ellip' })).join('');
  if (o.chlamy) s += ring(64, 218, 6, '#DCD3B4', '#7C6A3E', 2.2) + ring(76, 219, 6, '#DCD3B4', '#7C6A3E', 2.2);
  const labs = [[ma[0], ma[1], 'Canoe-shaped spore with cross-walls']];
  if (micro === 'head') labs.push([120, 192, 'Small oval spores in a wet head']);
  if (micro === 'chain') labs.push([120, 160, 'Small spores in long chains']);
  if (o.chlamy) labs.push([70, 218, 'Thick-walled resting spores']);
  return { field: s, labels: labs, px: 3, modes: ['natural', 'cotton'] };
};
/* Ceratocystis / Thielaviopsis: long-necked flask, chains of barrel spores, dark resting spores */
V.fwCerato = (o = {}) => () => {
  let s = hy('M20 236C100 226 200 244 320 230', 3.2);
  if (o.peri !== false) s += `<circle cx="96" cy="206" r="22" fill="#2E2218"/><path d="M96 186C94 140 98 90 96 46" stroke="#2E2218" stroke-width="5" fill="none"/>` + Array.from({ length: 6 }, (_, k) => `<path d="M${88 + k * 3} 48l-4 -8" stroke="#2E2218" stroke-width="1.4"/>`).join('') + `<ellipse cx="96" cy="38" rx="11" ry="7" fill="#F2E6C8" stroke="#B9A070"/>`;
  s += phialide(190, 232, -90, 40, 6, 2);
  for (let k = 0; k < 6; k++) s += `<rect x="184" y="${f1(176 - k * 13)}" width="12" height="11" rx="2.5" class="fh"/>`;
  [[250, 150], [272, 172], [256, 196], [236, 120]].forEach(([x, y], i) => s += ell(x, y, 10, 7.5, i * 30, '#5A3E20', '#2E2010', 1.6));
  const labs = [[190, 140, 'Chain of barrel-shaped spores pushed out of a long stalk'], [256, 172, 'Dark, thick-walled resting spores']];
  if (o.peri !== false) labs.push([96, 120, 'Long-necked fruiting body; sticky spores at the tip']);
  return { field: s, labels: labs, px: 2, modes: ['natural', 'cotton'], note: o.note };
};

/* ========== FIELD AND HAND-LENS VIEWS ========== */
V.fwField = (o = {}) => () => {
  const t = o.t; let s = '', labs = [], mag = o.mag || 'Hand lens', px = 0.05;
  const r = rng(o.seed || 7);
  if (t === 'rolfsii' || t === 'cepivora') {
    s = bg('#C9B48E') + `<path d="M0 180H340V284H0Z" fill="#8C6E4A"/><path d="M150 0H200V200H150Z" fill="${t === 'cepivora' ? '#E8DCC0' : '#7A9A4A'}"/>`;
    for (let i = 0; i < 40; i++) { const x = between(r, 100, 250), y = between(r, 150, 230); s += `<path d="M175 ${f1(y - 20)}L${f1(x)} ${f1(y)}" stroke="#FFFFFF" stroke-width="1.2" opacity=".85"/>`; }
    for (let i = 0; i < 16; i++) s += ring(between(r, 120, 230), between(r, 160, 226), t === 'cepivora' ? 2.4 : 4.6, t === 'cepivora' ? '#1E1A16' : '#B07A3A', t === 'cepivora' ? '#000' : '#6A4218', 1);
    labs = [[175, 140, 'White, fan-shaped threads at the stem base'], [140, 210, t === 'cepivora' ? 'Tiny black sclerotia, like poppy seeds' : 'Round tan sclerotia, like mustard seeds']];
  } else if (t === 'thread') {
    s = bg('#DCE6CF') + `<path d="M-10 90C90 100 200 80 360 100" stroke="#7A6248" stroke-width="16" fill="none"/>`;
    [[110, 96], [210, 92]].forEach(([x, y]) => s += `<path d="M${x} ${y}C${x - 10} ${y + 40} ${x + 20} ${y + 90} ${x + 4} ${y + 140}" stroke="#7A6248" stroke-width="3" fill="none"/><path d="M${x + 4} ${y + 140}c-30 10-40 40-30 70 30-6 40-36 30-70Z" fill="#8A6A3A" stroke="#5A4220"/>`);
    s += `<path d="M20 86C100 96 200 78 330 94M110 100C102 140 124 186 114 236M210 96C204 140 226 186 214 232" stroke="#F7F4EA" stroke-width="2.5" fill="none"/>`;
    labs = [[170, 88, 'White threads running along the branch'], [114, 236, 'Dead leaves left hanging, held by the threads']];
  } else if (t === 'brownroot') {
    s = bg('#8C6E4A') + `<path d="M-10 140C100 130 240 150 360 136" stroke="#A88458" stroke-width="54" fill="none"/>`;
    for (let i = 0; i < 70; i++) { const x = between(r, 40, 300), y = 138 + between(r, -20, 20); s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(between(r, 1.5, 4))}" fill="${i % 3 ? '#6A4A26' : '#C9B48E'}"/>`; }
    s += `<path d="M60 124C120 118 200 132 280 124" stroke="#5A3A1A" stroke-width="5" fill="none" opacity=".7"/>`;
    labs = [[170, 140, 'Brown crust with soil and stones stuck to it'], [170, 124, 'Golden-brown growing edge']];
    mag = 'Root, dug up'; px = 0.012;
  } else if (t === 'marasmius') {
    s = bg('#E9DFC6');
    for (let i = 0; i < 18; i++) { const x = 90 + (i % 6) * 32, y = 100 + Math.floor(i / 6) * 40; s += ell(x, y, 16, 20, 0, '#5A1E14', '#2E0E08'); }
    s += `<path d="M70 90C120 70 220 70 270 90M70 140C120 120 220 120 270 140" stroke="#FFFFFF" stroke-width="3" fill="none" opacity=".85"/>`;
    [[130, 80], [210, 120], [170, 170]].forEach(([x, y]) => s += `<path d="M${x} ${y}v-10" stroke="#F4EEDC" stroke-width="2"/><ellipse cx="${x}" cy="${y - 12}" rx="9" ry="4" fill="#F4EEDC" stroke="#C9BFA2"/>`);
    labs = [[170, 120, 'White threads over the fruitlets'], [130, 66, 'Small white mushrooms']];
    mag = 'Oil palm bunch'; px = 0.01;
  } else if (t === 'sooty') {
    s = bg('#DCE6CF') + `<path d="M40 200C60 80 220 40 300 70C280 170 160 230 40 200Z" fill="#7AA04A" stroke="#4E7A2A" stroke-width="3"/>`;
    s += `<path d="M90 170C110 110 210 80 270 90C250 150 170 190 90 170Z" fill="#1E1E1A" opacity=".85"/><path d="M200 120c10 -4 20 -2 26 4" stroke="#6A6A60" stroke-width="2" fill="none"/>`;
    for (let i = 0; i < 8; i++) s += ell(between(r, 110, 240), between(r, 110, 160), 3, 2, 0, '#E6C060', '#A07A20');
    labs = [[170, 140, 'Black, sooty coating that peels off'], [228, 126, 'Peels like paper when dry'], [180, 132, 'Scale insects whose honeydew it feeds on']];
    mag = 'Leaf'; px = 0.012;
  } else if (t === 'clubroot') {
    s = bg('#C9A878') + `<path d="M170 -10V60" stroke="#E9DDC0" stroke-width="14"/><path d="M170 60C120 80 110 130 130 170S180 230 170 270M170 60C230 80 240 140 210 180" fill="#EADFC2" stroke="#B4A27A" stroke-width="3"/><path d="M130 100C100 100 90 140 110 170C140 190 150 140 130 100ZM200 100c30 10 40 60 10 80-20-10-26-60-10-80Z" fill="#EADFC2" stroke="#B4A27A" stroke-width="2.4"/>`;
    labs = [[170, 140, 'Roots swollen into clubs'], [120, 136, 'Club breaks down and releases resting spores']];
    mag = 'Cabbage roots'; px = 0.006;
  } else if (t === 'dodder' || t === 'mistletoe') {
    s = bg('#DCE6CF') + `<path d="M40 284C60 200 120 120 300 40" stroke="#6A5A40" stroke-width="12" fill="none"/>`;
    if (t === 'dodder') { s += `<path d="M40 200C100 160 80 120 140 100S220 140 260 90S300 60 320 70M60 120C120 150 180 90 220 120S260 180 300 150" stroke="#E8A030" stroke-width="3" fill="none"/>`; for (let i = 0; i < 10; i++) s += `<circle cx="${f1(between(r, 80, 280))}" cy="${f1(between(r, 90, 160))}" r="3" fill="#F7F0D8" stroke="#C9A060"/>`; labs = [[140, 100, 'Yellow-orange leafless threads'], [170, 160, 'Threads twine round the host and suck its sap']]; }
    else { s += `<path d="M170 140C150 110 130 90 100 80M170 140C190 110 220 90 250 84M170 140C180 170 200 190 230 200" stroke="#4E6A2A" stroke-width="6" fill="none"/>` + [[100, 80], [250, 84], [230, 200], [140, 100], [210, 100]].map(([x, y], i) => ell(x, y, 18, 8, i * 30, '#6A8A3A', '#3E5A1A', 1.4)).join('') + [[190, 156], [198, 162], [206, 156]].map(([x, y]) => `<path d="M${x} ${y}v14" stroke="#D2463A" stroke-width="4" stroke-linecap="round"/>`).join(''); labs = [[170, 140, 'Mistletoe clump rooted into the branch'], [198, 164, 'Red tube-shaped flowers']]; }
    mag = t === 'dodder' ? 'In the field' : 'Tree branch'; px = 0.004;
  } else if (t === 'smutwhip') {
    s = bg('#DCE6CF') + `<path d="M170 284V170" stroke="#9AAA5A" stroke-width="20"/><path d="M170 170C170 120 160 70 150 30" stroke="#2A221A" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M160 150C130 110 110 90 80 80M180 150C210 110 240 90 270 80" stroke="#7A9A4A" stroke-width="6" fill="none"/>`;
    labs = [[160, 90, 'Black, whip-like shoot full of spores'], [170, 200, 'Sugarcane stalk']];
    mag = 'In the field'; px = 0.004;
  } else if (t === 'falsesmut') {
    s = bg('#DCE6CF') + `<path d="M170 284C170 200 160 120 120 40" stroke="#B9A060" stroke-width="3" fill="none"/>`;
    [[156, 200], [150, 170], [143, 140], [134, 110], [126, 80]].forEach(([x, y], i) => { s += ell(x + 10, y, 7, 12, -20, '#D9C78A', '#A08A4A'); if (i === 2 || i === 4) s += ring(x - 8, y + 4, 13, '#6A7A2A', '#3E4A10', 1.4) + ring(x - 8, y + 4, 8, '#C9A020', 'none', 0); });
    labs = [[135, 144, 'Grain replaced by a velvety green ball of spores'], [166, 200, 'Healthy grain']];
    mag = 'Rice panicle'; px = 0.04;
  } else if (t === 'powderyscab') {
    s = bg('#C9B48E') + `<ellipse cx="170" cy="140" rx="120" ry="90" fill="#D9B986" stroke="#A88A5A" stroke-width="3"/>`;
    for (let i = 0; i < 12; i++) { const x = between(r, 90, 250), y = between(r, 90, 190); s += ring(x, y, 10, '#B48A54', '#7A5A30', 2) + ring(x, y, 5, '#8A6A40', 'none', 0); }
    labs = [[170, 140, 'Raised pimples that burst into brown powder'], [110, 110, 'Powder = sponge-like balls of resting spores']];
    mag = 'Potato tuber'; px = 0.01;
  }
  return { field: s, labels: labs, px, modes: ['field'], magText: mag };
};

/* ========== OTHER SINGLE DRAWINGS ========== */
V.fwTaphrina = () => () => {
  let s = `<path d="M0 160H340V284H0Z" fill="#DDE8C8"/>`;
  for (let x = 20; x < 330; x += 13) s += `<rect x="${x}" y="108" width="11" height="52" rx="5" class="fh"/>` + [0, 1, 2, 3].map(k => `<circle cx="${x + 5.5}" cy="${118 + k * 9}" r="2.4" fill="#B9B39C"/>`).join('');
  for (let x = 0; x < 340; x += 22) s += `<rect x="${x}" y="162" width="20" height="16" rx="4" fill="#C9DCA8" stroke="#8FA86A"/>`;
  return { field: s, labels: [[170, 120, 'Layer of naked spore sacs (asci) on the leaf'], [175, 168, 'Leaf skin']], px: 3, modes: ['natural', 'cotton'], note: 'Taphrina makes no fruiting body; its spore sacs sit in a single layer on the leaf.' };
};
V.fwSynchytrium = () => () => {
  let s = `<path d="M0 0H340V284H0Z" fill="#DDE8C8"/>`;
  for (let x = -10; x < 350; x += 24) for (let y = 30; y < 260; y += 24) s += `<rect x="${x}" y="${y}" width="22" height="22" rx="5" fill="#C9DCA8" stroke="#8FA86A"/>`;
  [[150, 120], [210, 160], [110, 180]].forEach(([x, y]) => { s += ring(x, y, 30, '#F2D9A0', '#C9A050', 2); for (let k = 0; k < 9; k++) { const [px2, py2] = tipOf(x, y, k * 40, k % 3 ? 15 : 0); s += ring(px2, py2, 7, '#E89A30', '#A0601A', 1); } });
  return { field: s, labels: [[150, 120, 'Swollen host cell packed with orange spore sacs'], [210, 160, 'Orange gall on the leaf']], px: 1.6, modes: ['natural'], note: 'A chytrid: one of the simplest fungi. It lives inside single plant cells.' };
};
V.fwCephaleuros = () => () => {
  let s = leafSec(200, [], '#C9DCA8');
  s += hy('M30 196C100 192 220 200 320 194', 3).replace(/fhs/g, 'x').replace(/class="fho"/g, 'stroke="#C05A20" fill="none"').replace(/class="x"/g, 'stroke="#E8872A" fill="none"');
  [[100, 196], [170, 198], [240, 196]].forEach(([x, y]) => { s += `<path d="M${x} ${y}V${y - 90}" stroke="#E8872A" stroke-width="4"/><circle cx="${x}" cy="${y - 92}" r="5" fill="#E8872A"/>`; [-40, 0, 40].forEach(a => { const [tx, ty] = tipOf(x, y - 92, a - 90, 12); s += `<path d="M${x} ${y - 92}L${f1(tx)} ${f1(ty)}" stroke="#E8872A" stroke-width="2"/>` + ell(...tipOf(x, y - 92, a - 90, 20), 6, 8, a, '#F0A050', '#B05A1A'); }); });
  return { field: s, labels: [[170, 196, 'Orange threads under the leaf skin'], [170, 106, 'Hair-like stalk with spore sacs'], [100, 160, 'Orange colour from carotene']], px: 1.6, modes: ['natural'], note: 'Not a fungus: a green alga whose orange pigment hides the green. The "red rust" spots are its spore stalks.' };
};
V.fwPlasmo = (o = {}) => () => {
  let s = `<path d="M0 0H340V284H0Z" fill="#E9DFC6"/>`; const r = rng(o.seed || 3);
  for (let x = -20; x < 360; x += 46) for (let y = 10; y < 280; y += 40) { s += `<rect x="${x + (y % 80 ? 0 : 23)}" y="${y}" width="44" height="38" rx="8" fill="#F4ECD6" stroke="#B9A57A"/>`; }
  const filled = o.sponge ? [[170, 140]] : [[147, 130], [193, 90], [216, 170], [101, 170], [170, 210]];
  filled.forEach(([x, y]) => { if (o.sponge) { for (let k = 0; k < 40; k++) { const a = r() * 6.28, d = Math.sqrt(r()) * 26; s += ring(x + Math.cos(a) * d, y + Math.sin(a) * d, 3.4, '#A07A40', '#5A4020', 0.6); } } else for (let k = 0; k < 30; k++) s += ring(x - 18 + between(r, 0, 36), y - 14 + between(r, 0, 30), 2.4, '#C9B07A', '#8A6A3A', 0.6); });
  return { field: s, labels: o.sponge ? [[170, 140, 'Sponge-like ball of resting spores (sporosorus)']] : [[147, 130, 'Root cell packed with resting spores'], [60, 60, 'Healthy root cell']], px: o.sponge ? 1.8 : 1, modes: ['natural'], note: 'A soil protist, not a fungus. Its resting spores survive in soil for many years.' };
};
V.fwChoanephora = () => () => {
  let s = hy('M24 236C100 226 220 244 320 232', 3) + hy('M170 236C168 180 172 130 170 100', 4);
  s += ring(170, 92, 12, '#F2EEE2', '#8E8A70');
  for (let k = 0; k < 16; k++) { const [x, y] = tipOf(170, 92, k * 22.5, 20); s += spore(x, y, k * 22.5, 14, 6, { prof: 'ellip', fill: '#8A5A2A', stroke: '#4E2E10', septa: 0 }); }
  s += hy('M110 234C106 190 112 160 108 140', 2.6) + ring(108, 128, 12, '#3A2A1A', '#1E1610');
  return { field: s, labels: [[170, 92, 'Head of brown, striped spores'], [108, 128, 'Small dark spore sac'], [170, 200, 'Tall stalk']], px: 1.6, modes: ['natural', 'cotton'], note: 'The "pin" heads you can see on rotting flowers and fruit.' };
};
V.fwGlioceph = () => () => {
  let s = hy('M24 236C100 226 220 244 320 232', 3) + hy('M170 236V120', 5) + hy('M170 120V40', 3);
  [-60, -80, -100, -120].forEach(a => { const [x, y] = tipOf(170, 130, a, 16); s += `<path d="M170 130L${f1(x)} ${f1(y)}" class="fhs" stroke-width="3"/>`; [-25, 0, 25].forEach(b => s += phialide(x, y, a + b, 10, 3, 1)); });
  s += ball(170, 104, 18, '#F2EEE2', 12, 5);
  return { field: s, labels: [[170, 104, 'Wet ball of rod-shaped spores'], [170, 60, 'Sterile stalk tip grows past the head'], [170, 200, 'Spore stalk']], px: 2, modes: ['natural', 'cotton'] };
};

/* ========== NEMATODES ========== */
/* t: migr (slender, moves through roots) | spiral | reniform | citrus | foliar | stem */
V.fwNema = (o = {}) => () => {
  const t = o.t || 'migr';
  const worm = (d, w, col) => `<path d="${d}" stroke="#B9AE88" stroke-width="${w + 2}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${col || '#E9E1C6'}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  let s = '', labs = [];
  if (t === 'reniform') {
    s = bg('#E9DDC0') + `<path d="M0 170H340" stroke="#C9B48E" stroke-width="60"/>`;
    s += `<path d="M150 150C120 110 160 70 200 90C230 106 220 140 196 150C182 156 170 158 162 160Z" fill="#EADFC2" stroke="#9C8A62" stroke-width="2"/><path d="M162 160l-4 12" stroke="#9C8A62" stroke-width="3"/>`;
    s += `<ellipse cx="226" cy="140" rx="34" ry="26" fill="#D9C99A" opacity=".85" stroke="#A08A50"/>` + Array.from({ length: 10 }, (_, k) => ell(206 + (k % 5) * 10, 130 + Math.floor(k / 5) * 18, 4, 6, 0, '#F4EED8', '#A08A50', .7)).join('');
    labs = [[180, 110, 'Kidney-shaped female, half buried in the root'], [226, 140, 'Eggs in a jelly mass'], [160, 176, 'Root']];
  } else if (t === 'citrus') {
    s = bg('#E9DDC0') + `<path d="M0 190H340" stroke="#C9B48E" stroke-width="60"/>`;
    [[110, 170], [200, 168], [270, 174]].forEach(([x, y], i) => s += `<path d="M${x} ${y + 20}C${x - 4} ${y} ${x + 6} ${y - 10} ${x} ${y - 20}C${x - 20} ${y - 50} ${x + 20} ${y - 70} ${x + 26} ${y - 46}C${x + 30} ${y - 30} ${x + 10} ${y - 20} ${x + 4} ${y - 18}" fill="#EADFC2" stroke="#9C8A62" stroke-width="2"/>`);
    s += `<path d="M160 140c20-20 40-10 50 6" stroke="#C9B48E" stroke-width="16" stroke-linecap="round" fill="none" opacity=".6"/>`;
    labs = [[124, 120, 'Swollen back end of the female, outside the root'], [110, 190, 'Head buried in the root'], [190, 134, 'Soil stuck in egg jelly']];
  } else if (t === 'spiral') {
    s = `<path d="M170 140m-60 0a60 60 0 1 0 60 -60a44 44 0 1 0 -44 44a28 28 0 1 0 28 -28" stroke="#B9AE88" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M170 140m-60 0a60 60 0 1 0 60 -60a44 44 0 1 0 -44 44a28 28 0 1 0 28 -28" stroke="#E9E1C6" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M110 140l-4 -10" stroke="#6E6040" stroke-width="2"/>`;
    labs = [[110, 136, 'Strong spear (stylet)'], [230, 140, 'Rests coiled in a spiral']];
  } else {
    const long = t === 'stem' || t === 'foliar';
    s = worm('M50 200C100 150 140 240 200 170S260 90 286 84', t === 'foliar' ? 6 : 9) + `<path d="M284 86l-${t === 'foliar' ? 6 : 9} 3" stroke="#6E6040" stroke-width="${t === 'foliar' ? 1.2 : 2}"/>` + (t === 'migr' ? worm('M70 80C110 66 150 96 196 74', 7) : '');
    if (t === 'migr' && o.root) s = bg('#E9DDC0') + `<path d="M0 150H340" stroke="#D9C49A" stroke-width="70"/><path d="M60 150C120 140 200 160 280 146" stroke="#7A4A2A" stroke-width="10" opacity=".7" fill="none"/>` + s;
    labs = [[276, 88, t === 'foliar' ? 'Small, thin spear' : 'Spear (stylet) to pierce cells'], [150, 196, o.label || 'Worm-like body; moves through the tissue']];
    if (t === 'migr' && o.root) labs.push([170, 152, 'Dark tunnel of dead root cells']);
  }
  return { field: s, labels: labs, px: o.px || 0.55, modes: ['natural'], note: 'Nematodes are tiny worms, not microbes, but they are studied the same way under the microscope.' };
};

/* ========== ELECTRON MICROSCOPE: VIRUSES, VIROIDS, PHYTOPLASMAS ========== */
/* t: rod | flex | potex | closter | iso | gemini | nano | bacilli | tospo | reo | tenui | viroid | phytoplasma | liber */
V.fwEM = (o = {}) => () => {
  const t = o.t || 'flex', r = rng(o.seed || 21); let s = '', a = null, px = o.px || 300, labs = [];
  const P = '#E8E6E0', PS = '#9A988E';
  const put = (n, gap, fn) => scatter(n, gap, 24, r, [36, 30, 304, 250]).forEach(([x, y]) => { if (near(a, [x, y])) a = [x, y]; s += fn(x, y, between(r, 0, 180)); });
  if (t === 'rod') { const L = 0.3 * px; put(12, L * 0.7, (x, y, an) => `<g transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"><rect x="${f1(x - L / 2)}" y="${f1(y - 3)}" width="${f1(L)}" height="6" rx="1" fill="${P}" stroke="${PS}" stroke-width=".6"/><path d="M${f1(x - L / 2)} ${f1(y)}h${f1(L)}" stroke="#3A3A3A" stroke-width=".8"/></g>`); labs = [[a[0], a[1], 'Straight, rigid rod with a central canal']]; }
  else if (t === 'flex' || t === 'potex' || t === 'closter') { const L = (o.L || (t === 'closter' ? 2.0 : t === 'potex' ? 0.5 : 0.75)) * px; put(t === 'closter' ? 4 : 5, 40, (x, y, an) => { let d = `M${f1(x - L / 2)} ${f1(y)}`; for (let k = 1; k <= 8; k++) d += `Q${f1(x - L / 2 + (k - 0.5) * L / 8)} ${f1(y + between(r, -14, 14))} ${f1(x - L / 2 + k * L / 8)} ${f1(y + between(r, -6, 6))}`; return `<path d="${d}" stroke="${P}" stroke-width="${t === 'closter' ? 3.4 : 3}" fill="none" stroke-linecap="round" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"/>`; }); labs = [[a[0], a[1], t === 'closter' ? 'Very long, bendy thread' : t === 'potex' ? 'Bendy thread, shorter than a potyvirus' : 'Long, bendy thread']]; }
  else if (t === 'iso' || t === 'nano' || t === 'polero') { const d0 = (t === 'nano' ? 0.018 : t === 'polero' ? 0.025 : 0.029) * px; put(40, d0 * 2.2, (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(d0 / 2)}" fill="${P}" stroke="${PS}" stroke-width=".6"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(d0 / 5)}" fill="#7A7870"/>`); labs = [[a[0], a[1], 'Tiny round (isometric) particle']]; }
  else if (t === 'gemini') { const d0 = 0.018 * px; put(24, d0 * 3.4, (x, y, an) => { const [x2, y2] = tipOf(x, y, an, d0 * 0.9); return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(d0 / 2)}" fill="${P}" stroke="${PS}" stroke-width=".6"/><circle cx="${f1(x2)}" cy="${f1(y2)}" r="${f1(d0 / 2)}" fill="${P}" stroke="${PS}" stroke-width=".6"/>`; }); labs = [[a[0], a[1], 'Twinned pair of particles (geminivirus)']]; }
  else if (t === 'bacilli') { const L = 0.13 * px, w = 0.03 * px; put(16, L, (x, y, an) => `<rect x="${f1(x - L / 2)}" y="${f1(y - w / 2)}" width="${f1(L)}" height="${f1(w)}" rx="${f1(w / 2)}" fill="${P}" stroke="${PS}" stroke-width=".6" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"/>`); labs = [[a[0], a[1], 'Short, round-ended rod (bacilliform)']]; }
  else if (t === 'tospo') { const d0 = 0.1 * px; put(9, d0 * 1.6, (x, y) => { let g = `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(d0 / 2)}" fill="#CFCBC0" stroke="${P}" stroke-width="2"/>`; for (let k = 0; k < 18; k++) { const [x1, y1] = tipOf(x, y, k * 20, d0 / 2); const [x2, y2] = tipOf(x, y, k * 20, d0 / 2 + 4); g += `<path d="M${f1(x1)} ${f1(y1)}L${f1(x2)} ${f1(y2)}" stroke="${P}" stroke-width="1.4"/>`; } return g; }); labs = [[a[0], a[1], 'Round particle in a spiky membrane coat']]; }
  else if (t === 'reo') { const d0 = 0.065 * px; put(14, d0 * 1.8, (x, y) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(d0 / 2)}" fill="${P}" stroke="${PS}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(d0 / 3)}" fill="#BFBCB2" stroke="${PS}" stroke-width=".6"/>` + Array.from({ length: 12 }, (_, k) => { const [px2, py2] = tipOf(x, y, k * 30, d0 / 2); return `<circle cx="${f1(px2)}" cy="${f1(py2)}" r="1.6" fill="${P}"/>`; }).join('')); labs = [[a[0], a[1], 'Round particle with two shells and short spikes']]; }
  else if (t === 'tenui') { put(10, 30, (x, y, an) => `<path d="M${f1(x - 20)} ${f1(y)}c10-14 20 14 30 0s12 10 14 2" stroke="${P}" stroke-width="1.4" fill="none" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"/>` + (r() < 0.4 ? `<circle cx="${f1(x + 10)}" cy="${f1(y + 12)}" r="9" fill="none" stroke="${P}" stroke-width="1.4"/>` : '')); labs = [[a[0], a[1], 'Very thin threads, some in loops']]; }
  else if (t === 'viroid') { const L = 0.05 * px; put(5, L * 0.6, (x, y, an) => { let d = `M${f1(x - L / 2)} ${f1(y - 2)}H${f1(x + L / 2)}M${f1(x - L / 2)} ${f1(y + 2)}H${f1(x + L / 2)}`; for (let k = 0; k < 6; k++) { const cx = x - L / 2 + (k + 0.5) * L / 6; d += `M${f1(cx - 2)} ${f1(y - 2)}c-1-6 5-6 4 0M${f1(cx + 4)} ${f1(y + 2)}c-1 5 5 5 4 0`; } return `<path d="${d}" stroke="${P}" stroke-width="1.1" fill="none" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"/><path d="M${f1(x - L / 2)} ${f1(y - 2)}a2 2 0 0 0 0 4M${f1(x + L / 2)} ${f1(y - 2)}a2 2 0 0 1 0 4" stroke="${P}" stroke-width="1.1" fill="none" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"/>`; }); labs = [[a[0], a[1], 'Naked loop of RNA folded into a rod: no protein coat']]; }
  else if (t === 'phytoplasma' || t === 'liber') {
    px = o.px || 60;
    s = `<path d="M30 60H310V220H30Z" fill="#3A3A40" stroke="${P}" stroke-width="3"/><path d="M30 140H310" stroke="${P}" stroke-width="2" opacity=".6"/><path d="M120 60V220M220 60V220" stroke="${P}" stroke-width="2"/><path d="M120 120v40" stroke="#3A3A40" stroke-width="5"/>` + Array.from({ length: 7 }, (_, k) => `<circle cx="120" cy="${104 + k * 12}" r="2.4" fill="${P}"/>`).join('');
    const box = [40, 70, 300, 210];
    put(26, 14, (x, y, an) => x > box[0] && x < box[2] && y > box[1] && y < box[3] ? (t === 'phytoplasma' ? `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(between(r, 3, 8))}" ry="${f1(between(r, 3, 6))}" fill="#BDB8AC" stroke="${P}" stroke-width=".8" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"/>` : `<rect x="${f1(x - 6)}" y="${f1(y - 1.6)}" width="12" height="3.2" rx="1.6" fill="#BDB8AC" stroke="${P}" stroke-width=".6" transform="rotate(${f1(an)} ${f1(x)} ${f1(y)})"/>`) : '');
    labs = [[a[0], a[1], t === 'phytoplasma' ? 'Wall-less, shape-shifting cells (phytoplasmas)' : 'Thin rod-shaped bacteria'], [120, 70, 'Sieve plate between sieve tubes'], [270, 210, 'Sieve tube: the sap-carrying cell they live in']];
  }
  return { field: s, labels: labs, px, modes: ['em'] };
};
})();
