/* Live views for every organism that has no "Live" stain yet: what you would see
   alive under the microscope (or, for the parasitic plants, in a time-lapse).
   - moulds: thread tips growing, cytoplasm streaming, spores sprouting
   - water moulds, protists, the leaf alga: sporangia releasing swimming zoospores
   - yeasts: buds growing; nematodes: swimming in waves
   - viruses, viroids, phytoplasmas, Liberibacter: too small to see alive, so the
     living host cell they ride in, with its streaming cytoplasm
   Animations are plain CSS (see css/app.css, "Live views"): an-grow, an-flow, an-pose,
   plus the existing swim (mv), glide (gl) and jiggle (bw). */
(function (global) {
'use strict';
const { rng, H } = global.MSArt;
const { f1, between } = H;
const CX = 170, CY = 140;

/* ---------- animation helpers ---------- */
const st = (d, dl, extra) => `style="--d:${f1(d)}s;--dl:${f1(dl)}s${extra ? ';' + extra : ''}"`;
/* a thread that grows from its start to its end, then starts again */
const growHy = (d, w, dur, dl) => `<path class="fho an-grow" pathLength="1" d="${d}" stroke-width="${f1(w + 1.8)}" ${st(dur, dl)}/><path class="fhs an-grow" pathLength="1" d="${d}" stroke-width="${f1(w)}" ${st(dur, dl)}/>`;
const hy = (d, w) => H.hy(d, w);
/* granules or chloroplasts carried along a path (dash period 16) */
const flow = (d, col, w, dash, dur, rev) => `<path class="an-flow${rev ? ' rev' : ''}" d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${dash || '0.1 15.9'}" ${st(dur || 3, 0)}/>`;
/* a flipbook: each frame shows for a quarter of the cycle */
const poses = (frames, dur) => { const f = frames.length === 4 ? frames : [frames[0], frames[1] || frames[0], frames[2] || frames[1] || frames[0], frames[3] || frames[2] || frames[1] || frames[0]]; return f.map((s, i) => `<g class="an-pose${i ? '' : ' p0'}" ${st(dur, -(4 - i) / 4 * dur)}>${s}</g>`).join(''); };
const swim = (x, y, inner, r, far) => { const a = r() * 6.283, d = between(r, 14, far || 34); return `<g class="u mv" style="--dx:${f1(Math.cos(a) * d)}px;--dy:${f1(Math.sin(a) * d)}px;--rt:${f1(between(r, -60, 60))}deg;--d:${f1(between(r, 1.8, 3.2))}s;--dl:-${f1(between(r, 0, 3))}s"><g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(between(r, 0, 360))})">${inner}</g></g>`; };
const jiggle = (x, y, inner) => `<g class="u bw"><g transform="translate(${f1(x)} ${f1(y)})">${inner}</g></g>`;
const glide = (inner, dx, dy, d) => `<g class="u gl" style="--dx:${dx}px;--dy:${dy}px;--d:${d}s;--dl:0s">${inner}</g>`;

/* ---------- spores ---------- */
function spore(shape, fill, a) {
  const S = `stroke="rgba(30,30,25,.55)" stroke-width=".8"`;
  const rot = `transform="rotate(${f1(a || 0)})"`;
  switch (shape) {
    case 'oval': return `<ellipse rx="5" ry="3.3" fill="${fill}" ${S} ${rot}/>`;
    case 'rod': return `<rect x="-6" y="-2.3" width="12" height="4.6" rx="2.3" fill="${fill}" ${S} ${rot}/>`;
    case 'canoe': return `<path d="M-13 2C-6-4 6-4 13 2C6-1-6-1-13 2Z" fill="${fill}" ${S} ${rot}/>`;
    case 'long': return `<g ${rot}><path d="M-17 0H17" stroke="rgba(30,30,25,.55)" stroke-width="4.2" stroke-linecap="round"/><path d="M-17 0H17" stroke="${fill}" stroke-width="2.8" stroke-linecap="round"/><path d="M-8-2v4M0-2v4M8-2v4" stroke="rgba(30,30,25,.45)" stroke-width=".7"/></g>`;
    case 'club': return `<g ${rot}><path d="M-10 0C-10-5-3-6 4-4L12-1V1L4 4C-3 6-10 5-10 0Z" fill="${fill}" ${S}/><path d="M-6-4.5v9M-1-5v10M4-4v8M-8 0H6" stroke="rgba(20,15,10,.5)" stroke-width=".7"/></g>`;
    case 'barrel': return `<rect x="-5" y="-3.6" width="10" height="7.2" rx="2" fill="${fill}" ${S} ${rot}/>`;
    case 'spiny': { let s = `<circle r="5.2" fill="${fill}" ${S}/>`; for (let k = 0; k < 14; k++) { const t = k / 14 * 6.283; s += `<circle cx="${f1(Math.cos(t) * 5.6)}" cy="${f1(Math.sin(t) * 5.6)}" r=".7" fill="rgba(60,30,10,.6)"/>`; } return s; }
    case 'big': return `<circle r="24" fill="${fill}" ${S}/><circle r="20" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="2"/>`;
    default: return `<circle r="4.2" fill="${fill}" ${S}/>`;
  }
}
/* a spore sprouting a germ tube, in four steps */
function germinate(x, y, shape, fill) {
  const sp = `<g transform="translate(${x} ${y})">${spore(shape, fill, 0)}</g>`;
  const tube = l => `<path d="M${x + 4} ${y}q${f1(l * 0.4)} ${f1(-l * 0.15)} ${f1(l)} ${f1(-l * 0.35)}" class="fhs" stroke-width="3.4" fill="none"/>`;
  return poses([sp, `<path d="M${x + 4} ${y}l3-1" class="fhs" stroke-width="2.6"/>` + sp, tube(16) + sp, tube(34) + sp], 6);
}

/* ---------- moulds (and AMF, actino-like threads) ---------- */
const V = {};
V.mould = (o) => () => {
  const r = rng(o.seed || 3), sh = o.shape || 'round', fill = o.fill || '#E6DFC8';
  let s = '';
  const main = 'M26 206C80 196 140 180 196 160S262 140 300 128';
  s += hy(main, 8);
  if (o.septa) [70, 128, 186, 240].forEach((x, i) => { const y = [199, 185, 163, 143][i]; s += `<path d="M${x} ${y - 4}l1 8" stroke="var(--hyo)" stroke-width="1.2"/>`; });
  s += flow(main, '#5A5A50', 2.6, '0.1 7.9', 2.6, false);
  if (o.amf) s += flow(main, '#7A6A40', 2, '0.1 11.9', 3.4, true);
  s += growHy('M298 128C304 126 312 122 322 116', 8, 7, 0);
  s += growHy('M150 178C162 150 170 120 196 86', 7, 8, -2);
  s += growHy('M84 196C76 170 70 150 74 118', 7, 9, -5);
  if (o.amf) s += `<path d="M118 188C116 172 112 160 108 150" class="fhs" stroke-width="5" fill="none"/><g transform="translate(104 124)">${spore('big', fill)}</g>`;
  else s += germinate(188, 198, sh, fill);
  const loose = [[96, 72], [130, 104], [232, 74], [262, 212], [56, 150], [220, 236]];
  loose.forEach(([x, y]) => { s += jiggle(x, y, spore(sh, fill, between(r, 0, 180))); });
  const labels = [[192, 92, 'Growing tip'], [176, 168, o.amf ? 'Cytoplasm streams both ways' : 'Cytoplasm streams to the tips'], [130, 104, 'Loose spores jiggle in the water']];
  labels.push(o.amf ? [104, 124, 'Spore, filled with oil'] : [188, 198, 'Spore sprouting a new thread']);
  return { field: s, labels, px: o.px || 3, modes: ['live'], note: 'Thread growth is sped up; streaming is close to real speed.' };
};

/* ---------- water moulds, protists, the leaf alga: zoospores ---------- */
const zoo = (r, col, unequal) => { const body = `<ellipse rx="4.2" ry="3" fill="${col}" stroke="rgba(30,30,25,.6)" stroke-width=".8"/>`; const fl = (a, l) => `<path d="${H.wave(0, 0, a, l, 1.4, 6, r() * 6)}" fill="none" stroke="#F0EEE4" stroke-width=".9"/>`; return fl(160, unequal ? 9 : 16) + fl(200, unequal ? 22 : 16) + body; };
/* a sac that fills, opens and lets its zoospores swim out */
function releasing(x, y, shape, col, zcol) {
  const sac = (open, n, inner) => {
    let s = shape === 'round' ? `<circle cx="${x}" cy="${y}" r="20" fill="${col}" stroke="rgba(40,35,25,.6)" stroke-width="1.2"/>` : `<path d="M${x} ${y - 26}C${x + 18} ${y - 22} ${x + 20} ${y + 10} ${x} ${y + 20}C${x - 20} ${y + 10} ${x - 18} ${y - 22} ${x} ${y - 26}Z" fill="${col}" stroke="rgba(40,35,25,.6)" stroke-width="1.2"/>`;
    if (open) s += `<circle cx="${x}" cy="${y - (shape === 'round' ? 20 : 26)}" r="4.5" style="fill:var(--fb)"/>`;
    for (let i = 0; i < n; i++) { const a = i * 2.4, d = 4 + (i % 3) * 4.5; s += `<circle cx="${f1(x + Math.cos(a) * d)}" cy="${f1(y - 3 + Math.sin(a) * d)}" r="2.6" fill="${zcol}" opacity=".85"/>`; }
    return s + (inner || '');
  };
  const out = k => { let s = ''; for (let i = 0; i < k; i++) s += `<circle cx="${f1(x - 6 + i * 6)}" cy="${f1(y - 36 - (i % 2) * 6)}" r="3" fill="${zcol}" stroke="rgba(30,30,25,.6)" stroke-width=".7"/>`; return s; };
  return poses([sac(false, 9), sac(false, 9, `<path d="M${x} ${y - 4}v-14" stroke="${zcol}" stroke-width="3" opacity=".6"/>`), sac(true, 5) + out(3), sac(true, 0) + out(5)], 8);
}
V.zoospores = (o) => () => {
  const r = rng(o.seed || 7);
  let s = '';
  if (o.threads) { s += hy('M20 222C90 210 150 226 220 214S300 200 330 206', 5); s += growHy('M220 214C240 196 248 178 262 164', 5, 8, -3); }
  if (o.restingSpores) for (let i = 0; i < 14; i++) { const x = between(r, 70, 270), y = between(r, 180, 236); s += jiggle(x, y, o.sponge ? `<g>${[[0, 0], [4, 1], [2, 4], [-2, 4], [-4, 1], [-2, -3], [2, -3]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.4" fill="#9A6A3C"/>`).join('')}</g>` : `<circle r="2.6" fill="#8E7A56" stroke="rgba(30,25,15,.6)" stroke-width=".6"/>`); }
  if (o.rootHair) s += `<path d="M330 40C300 70 292 120 300 170" stroke="#C9BC98" stroke-width="16" fill="none" stroke-linecap="round"/><path d="M330 40C300 70 292 120 300 170" stroke="#E8DFC6" stroke-width="12" fill="none" stroke-linecap="round"/><g transform="translate(288 120) rotate(200)">${zoo(r, o.zcol || '#EDE6D2', o.unequal)}</g>`;
  s += releasing(o.sacX || 120, o.sacY || 120, o.sac || 'lemon', o.sacCol || '#E9E4D2', o.zcol || '#EDE6D2');
  for (let i = 0; i < (o.n || 7); i++) s += swim(between(r, 150, 260), between(r, 70, 190), zoo(r, o.zcol || '#EDE6D2', o.unequal), r);
  const labels = [[o.sacX || 120, o.sacY || 120, o.sacLabel || 'Sporangium releasing zoospores'], [210, 120, o.unequal ? 'Zoospores swim with two unequal flagella' : 'Zoospores swim with two flagella']];
  if (o.restingSpores) labels.push([170, 214, o.sponge ? 'Spore balls in the soil water' : 'Resting spores in the soil water']);
  if (o.rootHair) labels.push([296, 110, 'A zoospore settling on a root hair']);
  if (o.threads) labels.push([258, 168, 'Growing thread, no cross-walls']);
  return { field: s, labels, px: o.px || 4, modes: ['live'], note: o.note || 'Release of the zoospores is sped up; swimming is close to real speed.' };
};

/* ---------- yeasts: budding ---------- */
V.yeast = () => () => {
  const r = rng(13);
  let s = '';
  const cell = (x, y, a, rx) => `<ellipse cx="${x}" cy="${y}" rx="${rx || 14}" ry="${f1((rx || 14) * 0.78)}" class="y" transform="rotate(${a} ${x} ${y})"/><ellipse cx="${x + 2}" cy="${y - 1}" rx="${f1((rx || 14) * 0.35)}" ry="${f1((rx || 14) * 0.28)}" class="vac" transform="rotate(${a} ${x} ${y})"/>`;
  const bud = (x, y, a) => { const dx = Math.cos(a * Math.PI / 180), dy = Math.sin(a * Math.PI / 180); return poses([0, 4, 7, 10].map(b => cell(x, y, a) + (b ? `<circle cx="${f1(x + dx * (13 + b * 0.8))}" cy="${f1(y + dy * (11 + b * 0.8))}" r="${b}" class="y"/>` : '')), 9); };
  s += bud(120, 110, 30) + bud(230, 170, 200) + bud(110, 200, -40);
  [[210, 80, 20], [266, 116, 80], [70, 140, 0], [170, 150, 120], [190, 230, 60], [270, 200, 10]].forEach(([x, y, a]) => { s += jiggle(x, y, cell(0, 0, a, between(r, 11, 14))); });
  return { field: s, labels: [[132, 104, 'A bud growing'], [210, 80, 'Cells jiggle: yeasts cannot swim'], [230, 170, 'The bud will split off as a new cell']], px: 2.4, modes: ['live'], note: 'Budding is sped up: a bud takes about 1–2 hours.' };
};

/* ---------- nematodes: swimming in waves ---------- */
V.nema = (o) => () => {
  const worm = (x0, y0, L, ph, a) => {
    let d = ''; const n = 30;
    for (let i = 0; i <= n; i++) { const t = i / n, x = t * L, y = Math.sin(t * 9.5 - ph) * 12 * Math.sin(Math.PI * Math.min(1, t * 1.2 + 0.1)); d += (i ? 'L' : 'M') + f1(x) + ' ' + f1(y); }
    return `<g transform="translate(${x0} ${y0}) rotate(${a})"><path d="${d}" stroke="#4F4C40" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="#D9CCA8" stroke-width="7.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-3 ${f1(Math.sin(-ph) * 12 * Math.sin(Math.PI * 0.1))}h10" stroke="#5A4A30" stroke-width="1.3"/></g>`;
  };
  const one = (x, y, a, L, k) => glide(poses([0, 1, 2, 3].map(i => worm(x, y, L, i * 1.57 + k, a)), 1.1), Math.round(-Math.cos(a * Math.PI / 180) * 26), Math.round(-Math.sin(a * Math.PI / 180) * 26), 6);
  const s = one(60, 110, 8, 210, 0) + one(250, 200, 196, 150, 1.2);
  return { field: s, labels: [[66, 110, 'Head: a needle-like stylet for piercing plant cells'], [170, 122, 'The body bends in waves to swim'], [190, 204, 'Another worm']], px: o.px || 0.5, modes: ['live'] };
};

/* ---------- too small to see alive: the living host cell ---------- */
V.hostCell = (o) => () => {
  let s = '';
  const t = o.t;
  if (t === 'phloem') {
    // a phloem sieve tube: sap and its passengers flowing through sieve plates
    s += `<rect x="20" y="96" width="300" height="88" fill="#E7ECDA" stroke="#7E906A" stroke-width="4"/>`;
    [100, 200].forEach(x => { s += `<path d="M${x} 98V182" stroke="#7E906A" stroke-width="5" stroke-dasharray="7 4"/>`; });
    s += `<rect x="20" y="64" width="300" height="30" fill="#D8E2C4" stroke="#7E906A" stroke-width="3"/><circle cx="160" cy="79" r="8" fill="#B7C79C"/>`;
    s += flow('M18 140H322', o.col || '#C98FA0', o.w || 9, o.dash || '9 7', 1.6) + flow('M18 118H322', o.col || '#C98FA0', (o.w || 9) * 0.7, o.dash || '9 7', 2.1) + flow('M18 162H322', o.col || '#C98FA0', (o.w || 9) * 0.7, o.dash || '9 7', 1.9);
    return { field: s, labels: [[60, 140, o.what], [200, 120, 'Sieve plate: holes the sap flows through'], [160, 79, 'Companion cell, which keeps the tube alive'], [270, 176, 'Phloem sieve tube carrying sugary sap']], px: 4, modes: ['live'], note: o.note };
  }
  // a living leaf cell with streaming cytoplasm
  s += `<rect x="46" y="44" width="248" height="192" rx="18" fill="#D5DEC0" stroke="#6E8158" stroke-width="5"/><rect x="66" y="64" width="208" height="152" rx="12" fill="#EEF2E6"/>`;
  s += `<ellipse cx="248" cy="196" rx="17" ry="12" fill="#C6CFB0" stroke="#7E906A" stroke-width="1.2"/><circle cx="252" cy="194" r="4" fill="#9AA683"/>`;
  const loop = 'M76 70H264Q270 70 270 76V204Q270 210 264 210H76Q70 210 70 204V76Q70 70 76 70Z';
  s += flow(loop, '#4E8A3C', 7, '7 9', 5) + flow(loop, o.col || '#3A3A48', o.w || 2.6, o.dash || '0.1 3.9', 5);
  return { field: s, labels: [[170, 140, 'Vacuole: clear sap'], [170, 70, 'Chloroplasts carried round by streaming cytoplasm'], [70, 150, o.what], [248, 196, 'Nucleus']], px: 4, modes: ['live'], note: o.note };
};

/* ---------- parasitic plants: time-lapse ---------- */
V.dodder = () => () => {
  const host = `<path d="M232 270V20" stroke="#4E7A3C" stroke-width="14" stroke-linecap="round"/><path d="M228 270V20" stroke="#6FA055" stroke-width="5" opacity=".7"/>`;
  const shoot = (tx, ty) => `<path d="M110 268C112 220 116 180 120 150S${f1(tx - 8)} ${f1(ty + 30)} ${tx} ${ty}" stroke="#B9781E" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="M110 268C112 220 116 180 120 150S${f1(tx - 8)} ${f1(ty + 30)} ${tx} ${ty}" stroke="#E8A030" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  const s = host + `<path d="M60 270H290" stroke="#8A6A48" stroke-width="10"/>` + poses([[96, 80], [130, 70], [160, 88], [190, 96]].map(([x, y]) => shoot(x, y)), 6);
  return { field: s, labels: [[150, 82, 'The shoot tip circles, searching for a host'], [232, 120, 'Host stem'], [112, 240, 'Dodder seedling: no leaves, no roots to speak of']], px: 0.04, modes: ['live'], magText: 'Time-lapse', note: 'Time-lapse: in real life the tip takes about an hour to circle once. It grows toward the smell of a nearby host.' };
};
V.mistletoe = () => () => {
  const branch = `<path d="M10 196C90 180 200 186 330 170" stroke="#5E4630" stroke-width="40" fill="none"/><path d="M10 186C90 170 200 176 330 160" stroke="#7A5A3C" stroke-width="14" fill="none" opacity=".5"/>`;
  const seed = `<ellipse cx="170" cy="152" rx="13" ry="9" fill="#6E8A3A" stroke="#4A5E24" stroke-width="1.2"/><path d="M158 150C140 144 128 150 120 160M182 150C198 142 210 150 218 160" stroke="#EDE6C8" stroke-width="1.2" fill="none" opacity=".9"/>`;
  const root = (l, disc) => `<path d="M178 156C${184 + l * 0.2} ${158 + l * 0.2} ${188 + l * 0.3} ${160 + l * 0.4} ${190 + l * 0.2} ${163 + l * 0.6}" stroke="#9CB05A" stroke-width="4" fill="none" stroke-linecap="round"/>` + (disc ? `<ellipse cx="${f1(190 + l * 0.2)}" cy="${f1(166 + l * 0.6)}" rx="${disc}" ry="3" fill="#9CB05A" stroke="#6E8238" stroke-width="1"/>` : '');
  const leaves = `<path d="M170 144C160 124 166 108 176 100C184 116 180 132 170 144ZM170 144C150 136 140 124 142 112C156 116 166 128 170 144Z" fill="#6E8A3A" stroke="#4A5E24" stroke-width="1"/>`;
  const s = branch + poses([seed, seed + root(6), seed + root(16, 7), seed + root(16, 9) + leaves], 8);
  return { field: s, labels: [[140, 150, 'Seed glued to the bark by sticky threads'], [196, 170, 'A sucker disc grips the bark, then roots into the branch'], [170, 112, 'First leaves'], [60, 196, 'Host branch']], px: 0.06, modes: ['live'], magText: 'Time-lapse', note: 'Time-lapse over several weeks. Birds eat the berries and leave the sticky seeds on branches.' };
};

/* ---------- choosing a live view ---------- */
const AMF_RE = /^(Glomus|Gigaspora|Scutellospora|Acaulospora|Rhizophagus|Funneliformis|Entrophospora)\b/;
function sporeOf(m, k) {
  const n = m.name, look = m.look || '';
  if (/^(Trichoderma|Gliocladium)/.test(n)) return ['round', '#4E9F62'];
  if (/^Aspergillus/.test(n)) return ['round', /niger|awamori/.test(n) ? '#3A3430' : /flavus/.test(n) ? '#B9B23C' : '#6E8B5A'];
  if (/^Penicillium/.test(n)) return ['round', '#5D8F8A'];
  if (/^Metarhizium/.test(n)) return ['rod', '#6E8B3D'];
  if (/^Fusarium/.test(n) || k === 'fusarium') return ['canoe', '#EADBD0'];
  if (k === 'rust') return ['spiny', '#D9892B'];
  if (/smut|bunt/i.test(look) || /^(Ustilago|Sporisorium|Tilletia|Urocystis|Entyloma|Thecaphora)/.test(n)) return ['round', '#4A3A2C'];
  if (k === 'dema') return ['club', '#6B4F32'];
  if (k === 'cerco') return ['long', '#E3DBC2'];
  if (k === 'powdery') return ['barrel', '#F4F1E6'];
  if (k === 'colleto' || /^Colletotrichum/.test(n)) return ['rod', '#E79A6A'];
  if (/^Isaria/.test(n)) return ['oval', '#E3B9C4'];
  if (/^Purpureocillium/.test(n)) return ['oval', '#B48AB4'];
  if (/^(Rhizopus|Mucor)/.test(n)) return ['round', '#5A5048'];
  return ['oval', '#EDE7D4'];
}
function viewFor(m) {
  const g = m.group, n = m.name, k = m.views.map(v => v.k).find(Boolean) || '';
  const mk = (draw, cap) => ({ id: 'live', label: 'Live', draw, cap });
  if (g === 'bacterium' && /^(Anabaena|Cyanobacteria)/.test(n)) {
    const v0 = m.views[0];
    return mk(() => Object.assign({}, v0.draw(), { modes: ['live'] }), 'Live: the threads glide slowly over the glass, with no flagella. The larger pale cells (heterocysts) fix nitrogen from the air.');
  }
  if (/Liberibacter/.test(n)) return mk(V.hostCell({ t: 'phloem', what: 'Liberibacter cells carried in the sap', col: '#4A4A58', w: 3, dash: '5 11' }), 'Liberibacter cannot be grown in the lab and lives only inside the phloem, the sap tubes of the tree. This is a living sieve tube with the bacteria carried along in the sap (drawn larger than real). Psyllids pick them up when they feed.');
  if (g === 'phytoplasma') return mk(V.hostCell({ t: 'phloem', what: 'Phytoplasmas drifting with the sap', note: 'Phytoplasmas are drawn larger than real.' }), 'Phytoplasmas live only in the phloem, the sap tubes of the plant. This is a living sieve tube: they drift through it with the sugary sap and pass through the sieve plates to spread through the plant. Leafhoppers pick them up when they feed.');
  if (g === 'virus' || g === 'viroid') {
    const vir = g === 'virus';
    return mk(V.hostCell({ t: 'leaf', what: vir ? 'Virus particles (drawn far larger than real)' : 'Viroid RNA (drawn far larger than real)', note: vir ? 'Real virus particles are about 100 times too small to see here.' : 'Real viroids are even smaller than viruses.' }), (vir ? 'A virus is not alive on its own and is far too small to see with a light microscope. ' : 'A viroid is a bare loop of RNA, far too small to see with a light microscope. ') + 'What you can watch alive is the plant cell it lives in: the cytoplasm streams round the cell, carrying chloroplasts, and the ' + (vir ? 'virus particles are carried with it toward the next cell.' : 'viroid moves with it toward the next cell.'));
  }
  if (g === 'animal') return mk(V.nema({}), 'Live: the worms swim by bending their bodies in waves from head to tail. A sharp, hollow stylet at the head pierces plant cells so the worm can feed.');
  if (g === 'plant') return /^Cuscuta/.test(n) ? mk(V.dodder(), 'A dodder seedling has only a few days to find a host. Its shoot tip sweeps round in circles and grows toward the scent of a nearby plant; once it touches a stem, it coils round and pushes in suckers.') : mk(V.mistletoe(), 'Birds eat the mistletoe berries and wipe or drop the seeds, still wrapped in sticky threads, onto branches. The seed sprouts, grips the bark with a sucker disc and grows a root into the branch.');
  if (g === 'protist') return mk(V.zoospores({ unequal: true, restingSpores: true, sponge: /^Spongospora/.test(n), rootHair: true, sac: 'round', sacCol: /^Spongospora/.test(n) ? '#C9A27A' : '#D8CCB0', sacX: 100, sacY: 96, sacLabel: 'A resting spore opening', n: 6 }), 'Live, in soil water: resting spores sprout into tiny zoospores that swim with two flagella of unequal length. A zoospore that finds a root hair settles on it and injects itself into the cell.');
  if (g === 'alga') return mk(V.zoospores({ sac: 'round', sacCol: '#E8913C', zcol: '#E4A55A', sacX: 110, sacY: 110, sacLabel: 'Spore sac releasing zoospores', note: 'Release is sped up.' }), 'Live, in a drop of rain water: a spore sac from the velvety leaf spot breaks open and releases orange zoospores that swim with two flagella. Rain splash carries them to new leaves.');
  if (g === 'oomycete') return mk(V.zoospores({ threads: true, sac: 'lemon' }), 'Live, in a drop of water: a sporangium fills with zoospores, opens at its tip and lets them out. Each zoospore swims with two flagella toward the roots or leaf pores it will infect. Water moulds spread fastest when leaves stay wet.');
  if (g === 'yeast') return mk(V.yeast(), 'Live, in a drop of water: yeasts cannot swim, so the cells only jiggle. They multiply by budding: a small bud grows on the mother cell until it is full size and splits off.');
  if (g === 'fungus') {
    if (AMF_RE.test(n)) return mk(V.mould({ amf: true, fill: '#C9A14A', px: 1.4 }), 'Live: mycorrhizal threads have no cross-walls, and their cytoplasm streams both ways along them, carrying phosphate toward the root and sugars back out to the tips.');
    const [shape, fill] = sporeOf(m, k);
    return mk(V.mould({ shape, fill, septa: true, seed: n.length }), 'Live, in a drop of water: the tips of the threads grow, the cytoplasm streams toward them, and a spore sprouts a new thread (germinates). This is how the fungus spreads through soil or into a leaf.');
  }
  return null;
}
global.MSLive = { viewFor, V };
})(window);
