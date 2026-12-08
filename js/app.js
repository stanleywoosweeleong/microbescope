/* MicrobeScope app: slide tray, microscope stage, size ruler, quiz. */
(function () {
'use strict';
const { CX, CY, R } = MSArt;
const SPEC = window.MS_SPECIMENS, AMIS = window.AMIS, MODES = window.MS_MODES, NOTES = window.MS_MODE_NOTES;
const $ = (s, el) => (el || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* Italicise scientific names inside a caption: any "Genus species" or "G. species" we know. */
let SCI_RE = null;

/* ---------- Build the list of microbes ---------- */
const GROUP_ORDER = { bacterium: 0, phytoplasma: 0.5, actino: 1, fungus: 2, oomycete: 2, yeast: 3, mix: 4, protist: 5, alga: 5, animal: 6, plant: 7, virus: 8, viroid: 8 };
const GROUP_LABEL = { bacterium: 'Bacterium', actino: 'Actinomycete (thread-forming bacterium)', fungus: 'Fungus', oomycete: 'Water mould (oomycete)', yeast: 'Yeast', mix: 'Mixed culture', animal: 'Nematode (tiny worm, not a microbe)', virus: 'Virus', viroid: 'Viroid (naked RNA)', phytoplasma: 'Phytoplasma (wall-less bacterium)', protist: 'Protist', alga: 'Alga', plant: 'Parasitic plant' };
const MICROBES = AMIS.filter(m => SPEC[m.id]).map(m => {
  const s = SPEC[m.id];
  const nm = m.name.replace(/^Consortium:\s*/, '');
  return Object.assign({}, s, { id: m.id, name: nm, sci: !/consortium|mixed/i.test(m.name), slug: slug(nm), amis: m });
}).concat((window.MS_EXTRAS || []).map(x => Object.assign({}, x, { sci: true, slug: slug(x.name), amis: { functions: x.functions, genus: x.name.split(' ')[0] } }))).sort((a, b) => (GROUP_ORDER[a.group] - GROUP_ORDER[b.group]) || a.name.localeCompare(b.name));
/* Crop pathogens from the Fieldwise library: add each one, or add its facts to the entry that already draws it. */
{
  const FW = window.FIELDWISE || [], PS = window.MS_PATHOGENS || {};
  const GRP = { nematode: 'animal', parasitic_plant: 'plant' };
  const clean = sci => sci.split(' (')[0].replace(/^'|'$/g, '').replace(/ species complex.*$| sensu stricto.*$| and other .*$| and related .*$/, '').replace(/\s+and\s+.*$/, '').trim();
  FW.forEach(f => {
    const p = PS[f.id]; if (!p) return;
    if (p.use) { const t = MICROBES.find(m => m.id === p.use || m.name === p.use); if (t) { (t.fw = t.fw || []).push(f); if (!t.amis.functions.includes('pathogen')) t.amis = Object.assign({}, t.amis, { functions: t.amis.functions.concat('pathogen') }); } return; }
    const group = f.id === 'potato-common-scab' ? 'actino' : GRP[f.group] || f.group;
    const name = p.name || clean(f.sci);
    MICROBES.push(Object.assign({ group, look: p.look, size: p.size, views: p.views }, { id: 'fw-' + f.id, name, sci: !/virus|viroid|phytoplasma|fungi|complex|^Fungal/i.test(name) && !/virus|viroid|phytoplasma/.test(group), slug: slug(name), fw: [f], amis: { functions: ['pathogen'], genus: name.replace(/^Candidatus /, '').split(' ')[0] } }));
  });
  const seen = {}; MICROBES.forEach(m => { if (seen[m.slug]) m.slug += '-' + m.id.replace(/^fw-/, ''); seen[m.slug] = 1; });
  MICROBES.sort((a, b) => (GROUP_ORDER[a.group] - GROUP_ORDER[b.group]) || a.name.localeCompare(b.name));
}
const BY_SLUG = Object.fromEntries(MICROBES.map(m => [m.slug, m]));
{
  const names = new Set();
  MICROBES.forEach(m => { if (!m.sci) return; const w = m.name.split(' '); names.add(m.name.replace(/\s*\(.*\)/, '')); if (w[1]) names.add(w[0][0] + '\\. ' + w[1]); names.add(w[0]); });
  ['Rhizophagus irregularis', 'Funneliformis', 'Akanthomyces lecanii', 'Cordyceps fumosorosea', 'Serendipita indica', 'Lactiplantibacillus plantarum', 'Cereibacter sphaeroides', 'Heyndrickxia coagulans', 'Weizmannia coagulans', 'Ensifer meliloti', 'Trichormus azollae', 'Nostoc azollae', 'Linnemannia elongata', 'Paecilomyces lilacinus', 'Verticillium chlamydosporium', 'Gliocladium virens', 'Gliocladium roseum', 'Akanthomyces', 'K. pneumoniae', 'E. coli', 'P. bilaii', 'A. lecanii', 'Anabaena', 'Oscillatoria', 'Nostoc', 'Azolla', 'Gigaspora', 'Rhizobium', 'Bacillus', 'Paenibacillus', 'Pseudomonas', 'Pythium', 'Glomus', 'Mycoavidus cysteinexigens', 'Corticium salmonicolor', 'Rigidoporus lignosus', 'Salmonella', 'Purpureocillium', 'Pochonia', 'Trichoderma', 'Coniothyrium', 'P. oligandrum'].forEach(n => names.add(n.replace('.', '\\.')));
  const list = [...names].sort((a, b) => b.length - a.length).map(n => n.includes('\\.') ? n : n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  SCI_RE = new RegExp('\\b(' + list.join('|') + ')(?![a-z])', 'g');
}
const sciText = t => esc(t).replace(SCI_RE, '<i>$1</i>');

/* ---------- Rendering an eyepiece ---------- */
let UID = 0;
const drawCache = new Map();
function drawing(m, view) {
  const k = m.id + '/' + view.id;
  if (!drawCache.has(k)) drawCache.set(k, view.draw());
  return drawCache.get(k);
}
const SLOTS = [[10, 46, 'start'], [330, 46, 'end'], [10, 236, 'start'], [330, 236, 'end'], [10, 142, 'start'], [330, 142, 'end']];
function wrapText(t, n) {
  const w = t.split(' '), lines = []; let cur = '';
  w.forEach(x => { if ((cur + ' ' + x).trim().length > n && cur) { lines.push(cur); cur = x; } else cur = (cur + ' ' + x).trim(); });
  if (cur) lines.push(cur);
  return lines;
}
function resolveLabels(d, mode, z) {
  const tp = (x, y) => [CX + (x - CX) * z, CY + (y - CY) * z];
  const inField = ([x, y]) => Math.hypot(x - CX, y - CY) < R - 4;
  const used = [], out = [];
  const clear = p => used.every(u => Math.hypot(u[0] - p[0], u[1] - p[1]) > 22);
  let list = (d.labels || []).slice();
  if (mode === 'flag') list.push(['cell', 'Flagella (shown by the stain)']);
  if (mode === 'caps') list.push(['cell', 'Clear halo = slime capsule']);
  list.forEach(l => {
    let pt = null, text, onlyMode;
    if (typeof l[0] === 'number') { pt = tp(l[0], l[1]); text = l[2]; onlyMode = l[3]; }
    else if (String(l[0])[0] === '@') { const [x, y] = l[0].slice(1).split(',').map(Number); pt = tp(x, y); text = l[1]; }
    else {
      const cands = (d.anchors || []).filter(a => a[0] === l[0]).map(a => tp(a[1], a[2])).filter(p => inField(p) && clear(p));
      cands.sort((a, b) => Math.hypot(a[0] - CX, a[1] - CY) - Math.hypot(b[0] - CX, b[1] - CY));
      pt = cands[0]; text = l[1];

    }
    if (onlyMode && onlyMode !== mode) return;
    if (!pt || !inField(pt)) return;
    used.push(pt);
    out.push({ pt, text });
  });
  // assign slots: greedy, nearest free slot
  const free = SLOTS.slice();
  return out.slice(0, 6).map(L => {
    free.sort((a, b) => Math.hypot(a[0] - L.pt[0], a[1] - L.pt[1]) - Math.hypot(b[0] - L.pt[0], b[1] - L.pt[1]));
    return Object.assign(L, { slot: free.shift() });
  });
}
function scaleBar(pxPerUm) {
  const steps = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
  let best = steps[0];
  steps.forEach(s => { if (s * pxPerUm <= 96) best = s; });
  const txt = best >= 10000 ? best / 10000 + ' cm' : best >= 1000 ? best / 1000 + ' mm' : best < 1 ? Math.round(best * 1000) + ' nm' : best + ' µm';
  return { len: best * pxPerUm, txt };
}
function magText(d, z) {
  if (d.magText) return d.magText + (z > 1.05 ? ` · zoom ×${(Math.round(z * 10) / 10)}` : '');
  const m = d.px * z * 80.6, p = Math.pow(10, Math.floor(Math.log10(m)) - 1);
  return '≈ ×' + (Math.round(m / p) * p).toLocaleString('en');
}
function eyepiece(m, view, mode, z, opts = {}) {
  const d = drawing(m, view), id = 'ms' + (UID++);
  z = z || 1;
  const zoomT = z === 1 ? '' : `transform="translate(${CX} ${CY}) scale(${z}) translate(${-CX} ${-CY})"`;
  let s = `<defs><clipPath id="${id}c"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath><radialGradient id="${id}v" cx="50%" cy="50%" r="50%"><stop offset="78%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>`;
  s += `<rect width="340" height="284" rx="10" fill="#1E1A16"/><circle cx="${CX}" cy="${CY}" r="${R + 6}" fill="#3A332B"/>`;
  s += `<g clip-path="url(#${id}c)"><rect class="fieldbg" x="${CX - R}" y="${CY - R}" width="${2 * R}" height="${2 * R}"/><g ${zoomT}>${d.field}</g><circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#${id}v)"/></g>`;
  if (!opts.bare) {
    let L = '';
    resolveLabels(d, mode, z).forEach(({ pt, text, slot }) => {
      const [sx, sy, an] = slot, lines = wrapText(text, 22), lh = 13, cw = 5.9;
      const w = Math.max(...lines.map(l => l.length)) * cw + 10, h = lines.length * lh + 5;
      const top = sy > 140 ? sy - h : sy - 13;
      const bx = an === 'start' ? sx - 4 : sx - w + 4;
      const ex = an === 'start' ? bx + w : bx, ey = top + Math.min(h, 17) / 2;
      const tx = bx + 5;
      L += `<path class="leadh" d="M${pt[0].toFixed(1)} ${pt[1].toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}"/><path class="lead" d="M${pt[0].toFixed(1)} ${pt[1].toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}"/><circle class="dot" cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="2.4"/>`;
      L += `<rect class="pill" x="${bx.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="5"/><text class="lbl" x="${tx.toFixed(1)}" y="${(top + 12.5).toFixed(1)}">${lines.map((l, i) => `<tspan x="${tx.toFixed(1)}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('')}</text>`;
    });
    s += `<g class="labels">${L}</g>`;
    const mt = magText(d, z), sb = scaleBar(d.px * z);
    s += `<rect x="${CX - 52}" y="9" width="104" height="17" rx="8.5" fill="#1E1A16" opacity=".82"/><text x="${CX}" y="21" text-anchor="middle" class="lblm">${esc(mt)}</text>`;
    const bw = Math.max(sb.len, 40) + 20;
    s += `<rect x="${(CX - bw / 2).toFixed(1)}" y="244" width="${bw.toFixed(1)}" height="28" rx="8" fill="#1E1A16" opacity=".82"/><rect class="bar" x="${(CX - sb.len / 2).toFixed(1)}" y="250" width="${sb.len.toFixed(1)}" height="4"/><text x="${CX}" y="267" text-anchor="middle" class="lblm">${sb.txt}</text>`;
  }
  const label = opts.aria || `${m.name}, ${view.label}${MODES[mode] ? ', ' + MODES[mode] : ''}`;
  return `<svg class="il${opts.cls ? ' ' + opts.cls : ''}" viewBox="0 0 340 284" data-stain="${mode}" data-gram="${d.gram || ''}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

/* ---------- AMIS fact helpers ---------- */
const FN = { antifungal: 'Fights fungal disease', biocontrol: 'Biocontrol', root: 'Root growth', pgpr: 'Plant growth promoter', compost_activator: 'Compost starter', stress_tolerance: 'Stress tolerance', phytohormone: 'Plant hormones', nematode_control: 'Nematode control', phosphate: 'Frees phosphorus', p_solubiliser: 'Frees phosphorus', potassium: 'Frees potassium', insect_control: 'Kills pest insects', nitrogen_fixation: 'Fixes nitrogen', bioremediation: 'Breaks down pollutants', mycorrhizal: 'Mycorrhiza-related', photosynthetic: 'Photosynthetic', mineral_solubiliser: 'Dissolves minerals', nitrogen_cycling: 'Nitrogen cycling', soil_health: 'Soil health', pathogen: 'Causes crop disease', spoiler: 'Spoils ferments' };
const OXY = { aerobic: 'Needs oxygen', facultative: 'With or without oxygen', microaerophilic: 'Likes a little oxygen', anaerobic: 'No oxygen' };
const cap1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
function rangeBar(lo, opt, hi, min, max, unit) {
  const p = v => ((v - min) / (max - min) * 100).toFixed(1) + '%';
  return `<div class="range" aria-hidden="true"><i style="left:${p(lo)};width:calc(${p(hi)} - ${p(lo)})"></i><em style="left:${p(opt)}"></em></div><div class="range-l"><span>${lo}${unit}</span><span>best ${opt}${unit}</span><span>${hi}${unit}</span></div>`;
}
const WARN_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17.5v.01"/></svg>';

/* ---------- State ---------- */
const state = { tab: 'scope', m: MICROBES.find(m => m.name === 'Bacillus subtilis') || MICROBES[0], view: null, mode: null, zoom: 1, labels: true, still: false, kind: 'all', job: 'any', q: '' };

/* ---------- Slide tray ---------- */
const KINDS = [['all', 'All'], ['bacterium', 'Bacteria'], ['actino', 'Actinomycetes'], ['fungus', 'Fungi'], ['yeast', 'Yeasts'], ['virus', 'Viruses'], ['animal', 'Nematodes'], ['other', 'Others']];
const JOBS = [['any', 'Any job'], ['nitrogen_fixation', 'Fix nitrogen'], ['phosphate', 'Free phosphorus'], ['antifungal', 'Fight disease'], ['insect_control', 'Kill insects'], ['nematode_control', 'Nematodes'], ['mycorrhizal', 'Mycorrhiza'], ['compost_activator', 'Compost'], ['pathogen', 'Crop disease'], ['spoiler', 'Spoils ferments']];
function matches(m) {
  const K = { fungus: ['fungus', 'oomycete'], bacterium: ['bacterium', 'mix', 'phytoplasma'], virus: ['virus', 'viroid'], other: ['protist', 'alga', 'plant'] };
  if (state.kind !== 'all' && !(K[state.kind] || [state.kind]).includes(m.group)) return false;
  const f = m.amis.functions || [];
  if (state.job !== 'any') {
    const ok = state.job === 'phosphate' ? f.some(x => x === 'phosphate' || x === 'p_solubiliser') : state.job === 'antifungal' ? f.some(x => x === 'antifungal' || x === 'biocontrol') : f.includes(state.job);
    if (!ok) return false;
  }
  if (state.q) {
    const hay = (m.name + ' ' + m.look + ' ' + (m.renamed || '') + ' ' + (m.fw || []).map(f => f.disease + ' ' + f.sci + ' ' + f.crops.join(' ')).join(' ') + ' ' + f.map(x => FN[x] || x).join(' ') + ' ' + (m.amis.genus || '')).toLowerCase();
    if (!state.q.toLowerCase().split(/\s+/).every(w => hay.includes(w))) return false;
  }
  return true;
}
let thumbObs = null;
function renderTray() {
  const list = MICROBES.filter(matches);
  $('#trayCount').textContent = `${list.length} of ${MICROBES.length} microbes`;
  const ul = $('#trayList');
  ul.innerHTML = list.length ? list.map(m => `<li><button type="button" data-slug="${m.slug}"${m === state.m ? ' aria-current="true"' : ''}><span class="thumb" data-thumb="${m.slug}"></span><span><span class="nm">${m.sci ? '' : '<span style="font-style:normal">'}${esc(m.name)}${m.sci ? '' : '</span>'}</span><span class="lk">${esc(m.look)}</span></span></button></li>`).join('') : '<li class="empty">No microbe matches. Try another word or clear the filters.</li>';
  if (thumbObs) thumbObs.disconnect();
  thumbObs = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fillThumb(e.target); thumbObs.unobserve(e.target); } }), { root: null, rootMargin: '200px' }) : null;
  ul.querySelectorAll('[data-thumb]').forEach(t => thumbObs ? thumbObs.observe(t) : fillThumb(t));
}
function fillThumb(el) {
  const m = BY_SLUG[el.dataset.thumb]; if (!m || el.firstChild) return;
  const v = m.views[0], d = drawing(m, v);
  el.innerHTML = eyepiece(m, v, d.modes[0], 1, { bare: true, aria: '', cls: 'still' }).replace('role="img"', 'aria-hidden="true"');
}

/* ---------- Stage ---------- */
function pick(m, keepView) {
  state.m = m;
  const vOk = keepView && m.views.find(v => v.id === state.view);
  state.view = vOk ? state.view : m.views[0].id;
  state.mode = null; state.zoom = 1;
  renderStage(); markTray(); writeHash();
}
function markTray() { document.querySelectorAll('#trayList button').forEach(b => b.toggleAttribute('aria-current', b.dataset.slug === state.m.slug)); const cur = $('#trayList button[aria-current]'); if (cur) cur.setAttribute('aria-current', 'true'); }
function curView() { return state.m.views.find(v => v.id === state.view) || state.m.views[0]; }
function renderEyepiece() {
  const m = state.m, v = curView(), d = drawing(m, v);
  if (!state.mode || !d.modes.includes(state.mode)) state.mode = d.modes[0];
  $('#eyepiece').innerHTML = eyepiece(m, v, state.mode, state.zoom, { cls: (state.labels ? '' : 'nolabels') + (state.still ? ' still' : '') });
  $('#zoomOut').textContent = '×' + state.zoom.toFixed(1);
  $('#zoom').value = state.zoom;
  // stain buttons
  const seg = $('#stains');
  seg.parentElement.hidden = d.modes.length < 2;
  seg.innerHTML = d.modes.map(md => `<button type="button" data-mode="${md}" aria-pressed="${md === state.mode}">${esc(MODES[md] || md)}</button>`).join('');
  const note = NOTES[state.mode];
  $('#modeNote').hidden = !note || d.modes.length < 2;
  $('#modeNote').textContent = note || '';
  const moving = /class="u (mv|gl)/.test(d.field);
  $('#stillWrap').hidden = !(moving && (state.mode === 'live' || state.mode === 'natural'));
  $('#cap').innerHTML = sciText(v.cap || '') + (d.note ? ` <span class="small-note">${esc(d.note)}</span>` : '');
}
function renderStage() {
  const m = state.m, a = m.amis, v = curView();
  $('#tag').textContent = GROUP_LABEL[m.group] || '';
  $('#name').innerHTML = m.sci ? `<i>${esc(m.name)}</i>` : esc(m.name);
  $('#name').style.fontStyle = 'normal';
  $('#renamed').hidden = !m.renamed; $('#renamed').innerHTML = m.renamed ? sciText(m.renamed) : '';
  $('#look').textContent = m.look;
  $('#views').innerHTML = m.views.map(x => `<button type="button" data-view="${x.id}" aria-pressed="${x.id === v.id}">${esc(x.label)}</button>`).join('');
  $('#views').parentElement.hidden = m.views.length < 2;
  renderEyepiece();
  // facts
  const d0 = drawing(m, m.views[0]);
  const gram = d0.gram === 'pos' ? 'Gram-positive (purple)' : d0.gram === 'neg' ? 'Gram-negative (pink)' : d0.gram === 'var' ? 'Gram-variable' : null;
  let F = `<div class="facts">`;
  F += `<div class="fact"><b>Size</b><span>${esc(m.size)}</span></div>`;
  if (gram) F += `<div class="fact"><b>Gram stain</b><span>${gram}</span></div>`;
  if (a.oxygen) F += `<div class="fact"><b>Oxygen</b><span>${esc(OXY[a.oxygen] || cap1(a.oxygen))}</span></div>`;
  if (a.source) F += `<div class="fact"><b>Lives in</b><span>${esc(cap1(a.source))}</span></div>`;
  if (a.repro_speed) F += `<div class="fact"><b>Grows</b><span>${esc(cap1(a.repro_speed))}</span></div>`;
  F += `</div>`;
  let H = `<div class="sec">${F}</div>`;
  if (m.extra) H += `<div class="sec"><p>${sciText(m.extra)}</p></div>`;
  if (m.fw) H += m.fw.map(f => `<div class="sec"><h3>${esc(f.disease)}</h3><div class="facts">${[['Crops', f.crops.length > 14 ? f.crops.slice(0, 14).join(', ') + ` and ${f.crops.length - 14} more` : f.crops.join(', ')], ['What you see on the plant', f.sign], ['How it spreads', f.spread], ['Prevention', f.prevent]].filter(x => x[1]).map(([k, val]) => `<div class="fact"><b>${k}</b><span>${sciText(val)}</span></div>`).join('')}</div></div>`).join('') + `<p class="small-note" style="margin:-4px 0 12px">Disease facts from the Fieldwise crop-health library.</p>`;
  else if (m.facts) H += `<div class="sec"><h3>${a.functions.includes('pathogen') ? 'The disease' : a.functions.includes('spoiler') ? 'In your ferments' : 'Good to know'}</h3><div class="facts">${Object.entries(m.facts).map(([k, v]) => `<div class="fact"><b>${esc(k)}</b><span>${sciText(v)}</span></div>`).join('')}</div><p class="small-note" style="margin-top:6px">Not in the AMIS microbe list; mentioned in the AMIS and Soil Recovery apps.</p></div>`;
  const warns = [];
  if (a.safety_warning) warns.push(`<div class="warnbox bad">${WARN_IC}<div><b>Safety (AMIS):</b> ${esc(a.safety_warning)}</div></div>`);
  if (m.extraWarn) warns.push(`<div class="warnbox">${WARN_IC}<div><b>Handle with care:</b> ${sciText(m.extraWarn)}</div></div>`);
  if (warns.length) H += `<div class="sec">${warns.join('')}</div>`;
  if (!m.facts && !(m.fw && !a.taxonomy) && a.functions && a.functions.length) H += `<div class="sec"><h3>What it does on the farm</h3><div class="jobs">${[...new Set(a.functions.map(f => FN[f] || f))].map(f => `<span class="job">${esc(f)}</span>`).join('')}</div>${a.benefits && a.benefits.length ? `<ul style="margin-top:10px">${a.benefits.map(b => `<li>${sciText(b)}</li>`).join('')}</ul>` : ''}</div>`;
  if (a.temp || a.ph) H += `<div class="sec"><h3>Where it grows best</h3><div class="facts">${a.temp ? `<div class="fact"><b>Temperature</b>${rangeBar(a.temp.min, a.temp.opt, a.temp.max, 0, 60, '°C')}</div>` : ''}${a.ph ? `<div class="fact"><b>Soil pH</b>${rangeBar(a.ph.min, a.ph.opt, a.ph.max, 3, 10, '')}</div>` : ''}</div></div>`;
  if (a.application && a.application.length) H += `<div class="sec"><h3>How it is applied</h3><p>${a.application.map(esc).join(' · ')}</p>${a.paddy_niche ? `<p class="small-note" style="margin-top:6px">In rice paddies: ${esc(a.paddy_niche)}</p>` : ''}</div>`;
  if (a.documentedCrops && a.documentedCrops.length) H += `<div class="sec"><h3>Crops with records</h3><p>${a.documentedCrops.map(esc).join(', ')}</p></div>`;
  if (a.strains && a.strains.length) H += `<div class="sec"><h3>Known strains and products</h3><div class="strains">${a.strains.map(s => `<div><b class="mono">${esc(s.id)}</b> ${esc(s.product)} <span>· ${esc(s.company)}</span></div>`).join('')}</div><p class="small-note" style="margin-top:6px">Listed for identification only. Check that a product is registered in your country.</p></div>`;
  if (a.taxonomy && m.sci) H += `<div class="sec"><p class="tax">${['kingdom', 'phylum', 'class', 'order', 'family'].map(k => a.taxonomy[k]).filter(Boolean).map(esc).join(' › ')} › <i>${esc(a.genus)}</i></p><p class="small-note" style="margin-top:4px">Farm facts from AMIS.</p></div>`;
  $('#info').innerHTML = H;
  document.title = `${m.name} · MicrobeScope`;
}

/* ---------- Size ruler ---------- */
function sizeRange(m) {
  let seg = m.size.split(';')[0];
  if (seg.includes('×')) seg = seg.split('×')[1];
  const nums = (seg.match(/\d+(\.\d+)?/g) || []).map(Number);
  if (!nums.length) return null;
  const k = /\bmm\b/.test(seg) ? 1000 : /\bnm\b/.test(seg) ? 0.001 : 1;
  return [Math.min(...nums) * k, Math.max(...nums) * k];
}
function renderRuler() {
  const W = 960, x0 = 150, x1 = W - 20, lmin = -2, lmax = 3.4;
  const X = um => x0 + (Math.log10(um) - lmin) / (lmax - lmin) * (x1 - x0);
  const rows = [['bacterium', 'Bacteria'], ['actino', 'Actinomycetes'], ['yeast', 'Yeasts'], ['fungus', 'Fungi (spores, parts)'], ['amf', 'Mycorrhizal spores'], ['animal', 'Nematodes'], ['virus', 'Viruses (electron microscope)']];
  let y = 70, s = '';
  s += `<rect class="eye" x="${X(100)}" y="20" width="${x1 - X(100)}" height="100%"/>`;
  s += `<text x="${X(100) + 6}" y="36" style="fill:var(--good);font-weight:700">Visible to the naked eye →</text>`;
  s += `<text x="${X(0.2) + 4}" y="36" style="fill:var(--muted)">← too small for a light microscope</text><line x1="${X(0.2)}" x2="${X(0.2)}" y1="22" y2="100%" stroke="var(--muted)" stroke-dasharray="3 4"/>`;
  const bars = [];
  rows.forEach(([g, name]) => {
    const ms = MICROBES.filter(m => (g === 'amf' ? /Glomus|Gigaspora|Scutellospora|Acaulospora|Entrophospora/.test(m.name) : g === 'fungus' ? (m.group === 'fungus' || m.group === 'oomycete') && !/Glomus|Gigaspora|Scutellospora|Acaulospora|Entrophospora/.test(m.name) : (m.group === g || (g === 'bacterium' && m.group === 'phytoplasma') || (g === 'virus' && m.group === 'viroid')))).map(m => ({ m, r: sizeRange(m) })).filter(o => o.r);
    const lanes = [];
    ms.sort((a, b) => a.r[0] - b.r[0]).forEach(o => {
      const a = X(o.r[0]) - 2, b = X(o.r[1]) + 2;
      let li = lanes.findIndex(end => end < a); if (li < 0) { li = lanes.length; lanes.push(0); }
      lanes[li] = b; o.lane = li;
    });
    const h = Math.max(lanes.length, 1) * 9 + 14;
    s += `<text class="grp" x="10" y="${y + 12}">${name}</text><line x1="${x0}" x2="${x1}" y1="${y + h - 4}" y2="${y + h - 4}" stroke="var(--line)"/>`;
    ms.forEach(o => { const a = X(o.r[0]), b = Math.max(X(o.r[1]), a + 4); bars.push(o); s += `<rect class="bar" tabindex="0" role="button" aria-label="${esc(o.m.name)}: ${esc(o.m.size)}" data-slug="${o.m.slug}" x="${a.toFixed(1)}" y="${y + 4 + o.lane * 9}" width="${(b - a).toFixed(1)}" height="7" rx="3.5" fill="${g === 'bacterium' ? '#C24E78' : g === 'actino' ? '#5B3C99' : g === 'yeast' ? '#B5802A' : g === 'amf' ? '#3A57A8' : g === 'animal' ? '#8A6A3A' : g === 'virus' ? '#6A6A7A' : '#4E9F62'}"/>`; });
    y += h + 8;
  });
  // references
  const refs = [['Clay particle', 0.1, 2], ['Silt', 2, 50], ['Root hair (width)', 5, 20], ['Human hair (width)', 50, 100], ['Fine sand', 50, 250], ['Coarse sand', 250, 2000]];
  s += `<text class="grp" x="10" y="${y + 12}">For comparison</text>`;
  refs.forEach(([n, a, b], i) => { const yy = y + 4 + i * 14, xa = X(Math.max(a, 0.01)), xb = X(b); s += `<rect class="ref" x="${xa.toFixed(1)}" y="${yy}" width="${(xb - xa).toFixed(1)}" height="8" rx="4" opacity=".45"/><text x="${(xb + 6).toFixed(1)}" y="${yy + 8}" style="font-size:10.5px">${n}</text>`; });
  y += refs.length * 14 + 16;
  // axis
  s += `<line class="ax" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/>`;
  [[0.01, '10 nm'], [0.1, '0.1 µm'], [1, '1 µm'], [10, '10 µm'], [100, '100 µm'], [1000, '1 mm']].forEach(([v, t]) => s += `<line class="ax" x1="${X(v)}" x2="${X(v)}" y1="${y}" y2="${y + 6}"/><text class="tk" x="${X(v)}" y="${y + 19}" text-anchor="middle">${t}</text>`);
  [0.2, 0.5, 2, 5, 20, 50, 200, 500, 2000].forEach(v => { if (Math.log10(v) <= lmax) s += `<line class="ax" x1="${X(v)}" x2="${X(v)}" y1="${y}" y2="${y + 3}"/>`; });
  const H = y + 30;
  $('#ruler').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Sizes of the microbes on a log scale from 0.1 micrometre to 2 millimetres">${s.replace('height="100%"', `height="${y - 20}"`).replace('y2="100%"', `y2="${y}"`)}</svg>`;
  const show = sl => {
    const m = BY_SLUG[sl]; if (!m) return;
    document.querySelectorAll('#ruler .bar').forEach(b => b.classList.toggle('on', b.dataset.slug === sl));
    $('#rulerPick').innerHTML = `<b>${m.sci ? `<i>${esc(m.name)}</i>` : esc(m.name)}</b>: ${esc(m.size)}. ${esc(m.look)}. <a href="#/m/${m.slug}">Look at it →</a>`;
  };
  $('#ruler').onclick = e => { const b = e.target.closest('.bar'); if (b) show(b.dataset.slug); };
  $('#ruler').onkeydown = e => { const b = e.target.closest('.bar'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(b.dataset.slug); } };
}

/* ---------- Quiz ---------- */
const quiz = { n: 0, right: 0, cur: null, done: false };
function genus(m) { return m.name.split(' ')[0]; }
function nextQuiz() {
  const pool = MICROBES.filter(m => m.sci);
  let m; do { m = pool[Math.random() * pool.length | 0]; } while (quiz.cur && m === quiz.cur && pool.length > 1);
  const others = pool.filter(x => genus(x) !== genus(m) && x.group === m.group);
  const extra = pool.filter(x => genus(x) !== genus(m) && x.group !== m.group);
  const opts = [m]; const gs = new Set([genus(m)]);
  for (const src of [others, extra]) { const sh = src.slice().sort(() => Math.random() - 0.5); for (const x of sh) { if (opts.length >= 4) break; if (!gs.has(genus(x))) { gs.add(genus(x)); opts.push(x); } } }
  opts.sort(() => Math.random() - 0.5);
  quiz.cur = m; quiz.done = false;
  const v = m.views[0], d = drawing(m, v);
  $('#quizArt').innerHTML = eyepiece(m, v, d.modes[0], 1, { cls: 'nolabels', aria: 'A microbe under the microscope. Which one is it?' });
  $('#quizOpts').innerHTML = opts.map(o => `<button type="button" data-slug="${o.slug}">${esc(o.name)}</button>`).join('');
  $('#quizFb').innerHTML = ''; $('#quizNext').hidden = true;
  $('#quizScore').textContent = quiz.n ? `${quiz.right} / ${quiz.n} right` : '';
}
function answerQuiz(sl) {
  if (quiz.done) return; quiz.done = true; quiz.n++;
  const ok = sl === quiz.cur.slug; if (ok) quiz.right++;
  document.querySelectorAll('#quizOpts button').forEach(b => { b.disabled = true; if (b.dataset.slug === quiz.cur.slug) b.classList.add('right'); else if (b.dataset.slug === sl) b.classList.add('wrong'); });
  const v = quiz.cur.views[0], d = drawing(quiz.cur, v);
  $('#quizArt').innerHTML = eyepiece(quiz.cur, v, d.modes[0], 1);
  $('#quizFb').innerHTML = `<p><b>${ok ? 'Right!' : 'Not quite.'}</b> It is <i>${esc(quiz.cur.name)}</i>: ${esc(quiz.cur.look.toLowerCase())}.</p><p style="margin-top:6px"><a href="#/m/${quiz.cur.slug}">Open it in the microscope →</a></p>`;
  $('#quizScore').textContent = `${quiz.right} / ${quiz.n} right`;
  $('#quizNext').hidden = false; $('#quizNext').focus();
}

/* ---------- Routing ---------- */
function writeHash() {
  const h = `#/m/${state.m.slug}` + (state.view !== state.m.views[0].id || (state.mode && state.mode !== drawing(state.m, curView()).modes[0]) ? `/${state.view}` + (state.mode ? `/${state.mode}` : '') : '');
  if (location.hash !== h) history.replaceState(null, '', h);
}
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [tab, sl, vw, md] = h.split('/');
  const t = tab === 'ruler' || tab === 'quiz' || tab === 'about' ? tab : 'scope';
  state.tab = t;
  document.querySelectorAll('nav.tabs a').forEach(a => { if (a.dataset.tab === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.querySelectorAll('section.view').forEach(s => s.hidden = s.id !== 'v-' + t);
  if (t === 'scope') {
    const m = BY_SLUG[sl] || state.m;
    if (m !== state.m || !state.view || (vw && vw !== state.view)) {
      state.m = m; state.view = (vw && m.views.find(v => v.id === vw)) ? vw : m.views[0].id; state.mode = md || null; state.zoom = 1;
      renderStage(); markTray();
      const cur = $('#trayList button[aria-current]'); if (cur && sl) cur.scrollIntoView({ block: 'nearest' });
    }
    document.title = `${state.m.name} · MicrobeScope`;
  } else {
    document.title = { ruler: 'Size ruler', quiz: 'Quiz', about: 'About' }[t] + ' · MicrobeScope';
    if (t === 'ruler' && !$('#ruler').firstChild) renderRuler();
    if (t === 'quiz' && !quiz.cur) nextQuiz();
  }
}

/* ---------- Events ---------- */
function init() {
  $('#kinds').innerHTML = KINDS.map(([k, l]) => `<button type="button" data-kind="${k}" aria-pressed="${k === state.kind}">${l}</button>`).join('');
  $('#jobs').innerHTML = JOBS.map(([k, l]) => `<button type="button" data-job="${k}" aria-pressed="${k === state.job}">${l}</button>`).join('');
  $('#kinds').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.kind = b.dataset.kind; $('#kinds').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderTray(); };
  $('#jobs').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.job = b.dataset.job; $('#jobs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderTray(); };
  $('#q').oninput = e => { state.q = e.target.value.trim(); renderTray(); };
  $('#trayList').onclick = e => {
    const b = e.target.closest('button[data-slug]'); if (!b) return;
    pick(BY_SLUG[b.dataset.slug], true);
    if (matchMedia('(max-width:900px)').matches) $('#stage').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#views').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.view = b.dataset.view; state.zoom = 1; $('#views').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderEyepiece(); writeHash(); };
  $('#stains').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.mode = b.dataset.mode; renderEyepiece(); writeHash(); };
  $('#zoom').oninput = e => { state.zoom = parseFloat(e.target.value); renderEyepiece(); };
  $('#labels').onchange = e => { state.labels = e.target.checked; $('#eyepiece svg').classList.toggle('nolabels', !state.labels); };
  $('#still').onchange = e => { state.still = e.target.checked; $('#eyepiece svg').classList.toggle('still', state.still); };
  const step = dir => { const list = MICROBES.filter(matches); const pool = list.length ? list : MICROBES; let i = pool.indexOf(state.m); i = (i + dir + pool.length) % pool.length; pick(pool[i]); const cur = $('#trayList button[aria-current]'); if (cur) cur.scrollIntoView({ block: 'nearest' }); };
  $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
  document.addEventListener('keydown', e => {
    if (state.tab !== 'scope' || e.target.closest('input,textarea,select') || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === 'ArrowRight' || e.key === 'j') { e.preventDefault(); step(1); }
    if (e.key === 'ArrowLeft' || e.key === 'k') { e.preventDefault(); step(-1); }
    if (e.key === '+' || e.key === '=') { state.zoom = Math.min(3, state.zoom + 0.25); renderEyepiece(); }
    if (e.key === '-') { state.zoom = Math.max(1, state.zoom - 0.25); renderEyepiece(); }
  });
  // pinch / wheel zoom on the eyepiece
  $('#eyepiece').addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); state.zoom = Math.min(3, Math.max(1, state.zoom - e.deltaY * 0.01)); renderEyepiece(); }, { passive: false });
  $('#quizOpts').onclick = e => { const b = e.target.closest('button'); if (b) answerQuiz(b.dataset.slug); };
  $('#quizNext').onclick = nextQuiz;
  $('#toTray').onclick = e => { e.preventDefault(); $('#tray').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#q').focus({ preventScroll: true }), 400); };
  $('#count').textContent = MICROBES.length;
  renderTray();
  if (!location.hash) state.view = state.m.views[0].id, renderStage();
  window.addEventListener('hashchange', route);
  route();
  if (!state.view) { state.view = state.m.views[0].id; renderStage(); }
}
init();
window.MS_debug = { MICROBES, eyepiece, drawing };
})();
