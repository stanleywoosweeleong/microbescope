/* MicrobeScope drawings, part 4: microbes at war, and tank-mix tests.
   - V.dual: a "dual culture" petri dish, the standard lab test of whether one
     microbe holds back another (or whether two can share a tank).
   - V.coil: a mycoparasite (Trichoderma, Clonostachys) coiling around a pathogen hypha.
   - V.lysis: antibiotic-making bacteria next to a fungal hypha whose tips swell and burst. */
(function (global) {
'use strict';
const { V, rng, H } = global.MSArt;
const { f1, between, hy } = H;
let CLIP = 0;

/* One colony or streak on the dual plate.
   side: {fill, kind:'fungus'|'bact', state:'ok'|'dead'|'nogrow', edge}
   x: centre; reach: how far it grows toward the middle (x of its inner edge). */
function colony(sd, x, inner, o) {
  const dir = inner > x ? 1 : -1;
  if (sd.state === 'dead' || sd.state === 'nogrow') {
    // only the inoculation mark is left
    return sd.kind === 'bact'
      ? `<path d="M${x} 82V198" stroke="${sd.fill}" stroke-width="3" stroke-linecap="round" opacity=".45" stroke-dasharray="2 5"/>`
      : `<rect x="${x - 7}" y="133" width="14" height="14" rx="2" fill="#CFC3A0" stroke="#9C9070" stroke-width="1"/>`;
  }
  if (sd.kind === 'bact') {
    if (sd.cross) {
      // a test streak running toward the producer, stopping at `inner`
      const x2 = inner;
      return `<path d="M${sd.cross} ${sd.y}H${f1(x2)}" stroke="${sd.fill}" stroke-width="10" stroke-linecap="round"/><path d="M${sd.cross} ${sd.y - 2}H${f1(x2)}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".35"/>`;
    }
    return `<path d="M${x} 78V202" stroke="${sd.edge || 'rgba(60,50,30,.35)'}" stroke-width="${sd.w ? sd.w + 2 : 16}" stroke-linecap="round"/><path d="M${x} 78V202" stroke="${sd.fill}" stroke-width="${sd.w || 14}" stroke-linecap="round"/><path d="M${x - 2} 84V196" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".35"/>`;
  }
  // fungus: a round colony cut off where it stops
  const rr = Math.min(sd.r || 70, 100), id = 'dq' + (++CLIP);
  const cut = dir > 0 ? `<rect x="0" y="0" width="${f1(inner)}" height="284"/>` : `<rect x="${f1(inner)}" y="0" width="340" height="284"/>`;
  let s = `<clipPath id="${id}"><circle cx="170" cy="140" r="104"/></clipPath><clipPath id="${id}b">${cut}</clipPath><g clip-path="url(#${id})"><g clip-path="url(#${id}b)">`;
  s += `<circle cx="${x}" cy="140" r="${f1(rr + 4)}" fill="${sd.edge || sd.fill}" opacity=".35"/><circle cx="${x}" cy="140" r="${f1(rr)}" fill="${sd.fill}" opacity=".9"/>`;
  if (sd.rings) for (let k = 1; k <= 3; k++) s += `<circle cx="${x}" cy="140" r="${f1(rr * k / 3.6)}" fill="none" stroke="${sd.rings}" stroke-width="5" opacity=".55"/>`;
  const r = rng(x);
  for (let k = 0; k < 18; k++) { const a = k / 18 * 6.283 + r() * 0.2; s += `<path d="M${f1(x + Math.cos(a) * rr * 0.2)} ${f1(140 + Math.sin(a) * rr * 0.2)}L${f1(x + Math.cos(a) * rr * 0.92)} ${f1(140 + Math.sin(a) * rr * 0.92)}" stroke="#fff" stroke-width="1" opacity=".22"/>`; }
  s += `</g></g>`;
  if (o.stopEdge) s += `<path d="M${f1(inner)} ${f1(140 - Math.sqrt(Math.max(0, rr * rr - (inner - x) ** 2)))}V${f1(140 + Math.sqrt(Math.max(0, rr * rr - (inner - x) ** 2)))}" stroke="${o.stopEdge}" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
  s += `<rect x="${x - 6}" y="134" width="12" height="12" rx="2" fill="${sd.fill}" stroke="rgba(0,0,0,.3)" stroke-width="1"/>`;
  return s;
}

/* o: {a, b, rel:'meet'|'zone'|'over', prod:'a'|'b' (who makes the antibiotic, for 'zone'),
       uv, magText, labels: [[x,y,text]] (extra), names: [nameA, nameB]} */
V.dual = (o) => () => {
  const a = Object.assign({ kind: 'fungus', state: 'ok' }, o.a), b = Object.assign({ kind: 'fungus', state: 'ok' }, o.b);
  const agar = o.uv ? '#2A2740' : o.agar || '#E6D9AE';
  let s = o.uv ? `<circle cx="170" cy="140" r="112" fill="#1C1A2C" stroke="#3A3656" stroke-width="2"/>` : `<circle cx="170" cy="140" r="112" fill="#D8D4C6" stroke="#A9A496" stroke-width="2"/>`;
  s += `<circle cx="170" cy="140" r="106" fill="${agar}"/>`;
  const labels = [];
  const xa = a.kind === 'bact' ? 110 : 96, xb = b.kind === 'bact' ? 230 : 244;
  const live = sd => sd.state === 'ok';
  const nameA = (o.names || [])[0] || 'A', nameB = (o.names || [])[1] || 'B';
  // bacterium vs bacterium: cross-streak test (producer streak vertical, the other runs toward it)
  const bb = a.kind === 'bact' && b.kind === 'bact';
  if (bb) {
    const P = o.rel === 'zone' && o.prod === 'b' ? b : a, T = P === a ? b : a;
    const pn = P === a ? nameA : nameB, tn = P === a ? nameB : nameA;
    if (o.glow && live(P)) s += `<path d="M110 84V196" stroke="${o.glow}" stroke-width="70" stroke-linecap="round" opacity=".28"/>`;
    s += colony(P, 110, 0, o);
    const stop = o.rel === 'zone' ? 168 : 122;
    [104, 140, 176].forEach((y, i) => { s += colony(Object.assign({}, T, { cross: 276, y }), 276, stop, o); });
    labels.push([110, 96, live(P) ? pn + (o.rel === 'zone' ? ' (makes the antibiotic)' : '') : pn + (P.note || ': no growth')]);
    if (!live(T)) labels.push([250, 140, tn + (T.note || ': no growth')]);
    else labels.push([250, 176, tn]);
    if (o.rel === 'zone' && live(P) && live(T)) labels.push([142, 140, 'Clear gap: held back']);
    else if (live(P) && live(T)) labels.push([126, 104, 'Streaks touch: no fight']);
    return { field: s, labels: labels.concat(o.labels || []), px: 0.00244, modes: ['plate'], plate: true, magText: o.magText || 'Cross-streak test' };
  }
  // with a fungus: plugs or streaks facing each other
  let ia = 170, ib = 170, stopA = null, stopB = null;
  if (a.kind === 'bact') ia = xa; if (b.kind === 'bact') ib = xb;
  if (o.rel === 'meet') {
    if (a.kind === 'bact' && b.kind !== 'bact') ib = xa + 12;
    if (b.kind === 'bact' && a.kind !== 'bact') ia = xb - 12;
    if (a.kind !== 'bact' && b.kind !== 'bact') { ia = 170; ib = 170; }
  }
  if (o.rel === 'zone') {
    const P = o.prod === 'b' ? 'b' : 'a';
    if (P === 'a') { ib = (a.kind === 'bact' ? xa : 150) + 52; stopB = '#8A6A4A'; ia = a.kind === 'bact' ? xa : 150; }
    else { ia = (b.kind === 'bact' ? xb : 190) - 52; stopA = '#8A6A4A'; ib = b.kind === 'bact' ? xb : 190; }
  }
  if (o.rel === 'over') { ia = 300; ib = 170; }
  if (!live(a)) ib = Math.max(ib, 60);
  if (!live(b)) ia = Math.min(ia, 280);
  if (!live(a) && b.kind !== 'bact') ib = 40;
  if (!live(b) && a.kind !== 'bact') ia = 300;
  if (o.uv && o.glow) { const gx = o.prod === 'b' ? xb : xa; s += `<circle cx="${gx}" cy="140" r="62" fill="${o.glow}" opacity=".22"/><circle cx="${gx}" cy="140" r="40" fill="${o.glow}" opacity=".35"/>`; }
  // draw the loser under the winner for 'over'
  if (o.rel === 'over') {
    s += colony(Object.assign({ r: 64 }, b), xb, ib, {});
    s += colony(Object.assign({ r: 116 }, a), xa, ia, {});
    // a thin film of A over B, sprinkled with A's spores: it is growing on top
    const id = 'dq' + (++CLIP);
    s += `<clipPath id="${id}"><circle cx="170" cy="140" r="104"/></clipPath><g clip-path="url(#${id})"><circle cx="${xb}" cy="140" r="62" fill="${a.fill}" opacity=".42"/></g>`;
    const r = rng(7);
    for (let k = 0; k < 70; k++) { const x = between(r, 186, 300), y = between(r, 80, 200); if (Math.hypot(x - xb, y - 140) < 60 && Math.hypot(x - 170, y - 140) < 100) s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(between(r, 1.5, 3))}" fill="${a.spot || '#2F7A45'}" opacity=".8"/>`; }
    labels.push([120, 110, nameA], [262, 150, nameB + ', overgrown'], [222, 104, nameA + ' grows on top of it']);
  } else {
    s += colony(Object.assign({ r: a.kind === 'bact' ? 0 : 72 }, a), xa, ia, { stopEdge: stopA });
    s += colony(Object.assign({ r: b.kind === 'bact' ? 0 : 72 }, b), xb, ib, { stopEdge: stopB });
    labels.push([xa, 186, live(a) ? nameA : nameA + (a.note || ': no growth')], [xb, 96, live(b) ? nameB : nameB + (b.note || ': no growth')]);
    if (o.rel === 'zone' && live(a) && live(b)) labels.push([o.prod === 'b' ? (ia + ib) / 2 - 6 : (ia + ib) / 2 + 6, 140, 'Clear zone: held back']);
    if (o.rel === 'meet' && live(a) && live(b)) labels.push([170, 182, 'They meet and share the dish']);
  }
  if (o.uv && o.glow) labels.push([o.prod === 'b' ? xb : xa, 200, 'Glow under UV: iron-grabbing siderophore']);
  return { field: s, labels: labels.concat(o.labels || []), px: 0.00244, modes: ['plate'], plate: true, magText: o.magText || (o.uv ? 'Dual culture, under UV' : 'Dual culture plate') };
};

/* A mycoparasite coiling around a pathogen hypha (Trichoderma on Rhizoctonia, Clonostachys on Botrytis). */
V.coil = (o = {}) => () => {
  const pc = o.path || '#9A7650', po = o.pathEdge || '#6B4E30';
  // pathogen: thick pigmented hypha with a right-angle side branch and cross-walls
  const P = 'M14 132C80 124 150 136 210 128S290 120 330 126';
  let s = `<path d="${P}" stroke="${po}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="${P}" stroke="${pc}" stroke-width="16" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M74 127C76 150 72 190 78 260" stroke="${po}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M74 127C76 150 72 190 78 260" stroke="${pc}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M70 150h12M68 200h14M40 120v16M118 122v16" stroke="${po}" stroke-width="2"/>`;
  // the stretch under attack: wall broken, contents gone (paler, wrinkled)
  s += `<path d="M206 128S260 120 300 124" stroke="#D9C9A8" stroke-width="13" fill="none" stroke-linecap="round" opacity=".9"/>`;
  s += `<path d="M214 125q6 4 12 0t12 1t12-1t12 1t12-1" stroke="${po}" stroke-width="1.2" fill="none" opacity=".7"/>`;
  [[168, 136], [188, 126], [232, 122], [262, 128]].forEach(([x, y]) => { s += `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="2.4" fill="#F2EAD6" stroke="${po}" stroke-width=".8"/>`; });
  // the mycoparasite: thin hyaline hypha coming in from below, then coiling
  let d = 'M110 270C116 220 126 180 140 142';
  for (let i = 0, x = 140; x < 286; i++, x += 13) d += `Q${x + 6.5} ${i % 2 ? 154 : 104} ${x + 13} 129`;
  s += hy(d, 3.6);
  // a few short hooks pressing into the wall
  [[156, 118], [195, 140], [247, 117]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="3.2" class="fh" stroke-width="1"/>`; });
  // its own spores nearby
  if (o.spore) [[44, 60], [58, 48], [272, 210], [288, 222], [258, 230]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y}" r="3.4" fill="${o.spore}" stroke="rgba(0,0,0,.25)" stroke-width=".6"/>`; });
  const lab = [[122, 128, o.pathName || 'Pathogen hypha (brown, thick)'], [200, 106, (o.name || 'Trichoderma') + ' coils around it'], [150, 140, 'Pressing hook: enzymes dissolve the wall'], [278, 124, 'Emptied, collapsed stretch'], [119, 225, (o.name || 'Trichoderma') + ' hypha']];
  return { field: s, labels: lab, px: 3, modes: ['natural', 'cotton'] };
};

/* Antibiotic-making bacteria (or actinomycete threads) beside a fungal hypha whose tips swell and burst. */
V.lysis = (o = {}) => () => {
  const r = rng(o.seed || 5);
  let s = '';
  // healthy part of the pathogen far from the bacteria
  s += hy('M6 70C60 74 100 66 140 80', 12) + hy('M60 72C62 40 54 20 58 0', 10) + hy('M296 172C272 190 248 204 222 214', 12);
  // swollen tips facing the bacteria
  s += `<circle cx="150" cy="84" r="17" class="fh" stroke-width="2"/><circle cx="150" cy="84" r="9" fill="#F4F1E4" opacity=".8"/>`;
  // a burst tip: open wall and leaking granules
  s += `<path d="M216 216C204 206 194 206 190 196M216 220C206 232 196 236 186 236" class="fhs" stroke-width="3" fill="none"/><path d="M216 216C204 206 194 206 190 196M216 220C206 232 196 236 186 236" class="fho" stroke-width="1" fill="none"/>`;
  for (let k = 0; k < 16; k++) { const a = between(r, 2.2, 4.1), d = between(r, 6, 32); s += `<circle cx="${f1(186 + Math.cos(a) * d)}" cy="${f1(216 + Math.sin(a) * d)}" r="${f1(between(r, 1.4, 3))}" fill="#C9BE93" opacity=".85"/>`; }
  // the microbe making the antibiotic
  if (o.actino) {
    const br = (x, y, a, l) => { let p = `M${x} ${y}`; let cx = x, cy = y, aa = a; for (let i = 0; i < l; i += 8) { aa += between(r, -18, 18); cx += Math.cos(aa * Math.PI / 180) * 8; cy += Math.sin(aa * Math.PI / 180) * 8; p += `L${f1(cx)} ${f1(cy)}`; } return p; };
    let d = br(180, 150, 200, 90) + br(180, 150, 20, 80) + br(150, 160, 120, 60) + br(205, 140, -60, 50) + br(170, 152, 260, 40) + br(120, 170, 160, 50);
    s += `<path d="${d}" stroke="#6E5A8A" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  } else {
    for (let k = 0; k < 34; k++) {
      const a = r() * 6.283, d = Math.sqrt(r()) * 52, x = 178 + Math.cos(a) * d * 1.2, y = 150 + Math.sin(a) * d * 0.8;
      s += `<rect x="${f1(x - 5)}" y="${f1(y - 1.8)}" width="10" height="3.6" rx="1.8" fill="${o.col || '#5A5E58'}" transform="rotate(${f1(between(r, 0, 180))} ${f1(x)} ${f1(y)})"/>`;
    }
  }
  // a faint ring: where the antibiotic has spread
  s += `<ellipse cx="178" cy="150" rx="${o.actino ? 96 : 88}" ry="70" fill="none" stroke="#8FA0B8" stroke-width="1.4" stroke-dasharray="4 5" opacity=".8"/>`;
  const lab = [[166, 98, 'Swollen tip: wall weakened'], [188, 226, 'Burst tip leaking its contents'], [178, 150, o.actino ? (o.name || 'Streptomyces') + ' threads' : (o.name || 'Bacillus') + ' cells'], [30, 70, 'Healthy pathogen hypha'], [262, 150, 'Antibiotic spreading from the cells']];
  return { field: s, labels: lab, px: 4, modes: ['natural'] };
};

})(window);
