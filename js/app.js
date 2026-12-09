/* MicrobeScope app: slide tray, microscope stage, size ruler, quiz. */
(function () {
'use strict';
const { CX, CY, R, V } = MSArt, f1 = MSArt.H.f1;
const SPEC = window.MS_SPECIMENS, AMIS = window.AMIS, MODES = window.MS_MODES, NOTES = window.MS_MODE_NOTES;
const $ = (s, el) => (el || document).querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const I18N = window.MSI18N || { T: s => s, width: s => String(s).length, wrap: null, lang: () => 'en', onChange() {}, setNames() {}, name: () => '', init() {} };
const T = I18N.T, tw = I18N.width, fmt = I18N.fmt || ((t, v) => t.replace(/\{(\d+)\}/g, (m, k) => v[+k]));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/* Italicise scientific names inside a caption: any "Genus species" or "G. species" we know. */
let SCI_RE = null;

/* ---------- Build the list of microbes ---------- */
const GROUP_ORDER = { bacterium: 0, phytoplasma: 0.5, actino: 1, fungus: 2, oomycete: 2, yeast: 3, mix: 4, protist: 5, alga: 5, animal: 6, plant: 7, virus: 8, viroid: 8 };
const GROUP_LABEL = { bacterium: 'Bacterium', actino: 'Actinomycete (thread-forming bacterium)', fungus: 'Fungus', oomycete: 'Water mould (oomycete)', yeast: 'Yeast', mix: 'Mixed culture', animal: 'Nematode (tiny worm, not a microbe)', virus: 'Virus', viroid: 'Viroid (naked RNA)', phytoplasma: 'Phytoplasma (wall-less bacterium)', protist: 'Protist', alga: 'Alga', plant: 'Parasitic plant' };
/* Only the microbe names come from AMIS. Every fact shown for them comes from data/facts.js (researched, with sources). */
const FACTS = window.MS_FACTS || {};
/* Jobs for the filter, from the researched roles. Traits (fixes nitrogen, mycorrhiza, breaks down residues, infects insects or nematodes) count
   at any evidence level; farm effects (frees phosphorus, fights disease) need pot, field or product evidence. */
const JOB_RX = [['nitrogen_fixation', /nitrogen[- ]fix|fix(es|ing)?( some)? nitrogen|\bN2?[- ]fix|^(?!.*help).*nodulat/i, 1], ['phosphate', /phosph/i], ['antifungal', /disease|rot\b|rots\b|wilt|mildew|blight|mould|mold|damping|pathogen|antifungal|biofungicide|parasitis/i], ['insect_control', /insect|whitefl|aphid|thrip|caterpillar|larva|mosquito|beetle|termite|weevil|borer|grub|locust|\bmites?\b|pest/i, 1], ['nematode_control', /nematode/i, 1], ['mycorrhizal', /mycorrhiz/i, 1], ['compost_activator', /compost|decompos|cellulose|lignin|residue|straw/i, 1]];
function factsAmis(id, nm) {
  const F = FACTS[id];
  if (!F) return { functions: [], genus: nm.split(' ')[0] };
  const ben = F.roles.filter(r => !/causes?\b[^.]*\b(disease|rot|infection)|plant pathogen|crop pathogen/i.test(r.role));
  const jobs = JOB_RX.filter(([k, rx, trait]) => ben.some(r => (trait || r.evidence !== 'lab') && rx.test(trait ? r.role + ' ' + r.text : r.role) && !(k === 'antifungal' && /insect|nematode|bioremed/i.test(r.role)))).map(x => x[0]);
  if (F.roles.some(r => /causes?\b[^.]*\b(disease|rot)|plant pathogen|crop pathogen/i.test(r.role))) jobs.push('pathogen');
  const num = o => o && [o.min, o.opt, o.max].every(v => typeof v === 'number') ? o : null;
  return { functions: jobs, genus: (binomial(F.name) || nm).split(' ')[0], temp: num(F.growth.temp), ph: num(F.growth.ph), F };
}
const MICROBES = AMIS.filter(m => SPEC[m.id]).map(m => {
  const s = SPEC[m.id];
  const nm = m.name.replace(/^Consortium:\s*/, '');
  return Object.assign({}, s, { id: m.id, name: nm, sci: !/consortium|mixed/i.test(m.name), slug: slug(nm), amis: factsAmis(m.id, nm) });
}).concat((window.MS_EXTRAS || []).map(x => Object.assign({}, x, { sci: true, slug: slug(x.name), amis: x.F ? { functions: x.functions, genus: x.name.split(' ')[0], F: x.F, temp: x.F.growth.temp, ph: null } : { functions: x.functions, genus: x.name.split(' ')[0] } }))).sort((a, b) => (GROUP_ORDER[a.group] - GROUP_ORDER[b.group]) || a.name.localeCompare(b.name));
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
/* A Live view for every organism that has no Live stain (js/live.js). */
if (window.MSLive) MICROBES.forEach(m => {
  if (['bacterium', 'actino', 'mix'].includes(m.group) && !/^(Anabaena|Cyanobacteria)|Liberibacter/.test(m.name)) return;
  const lv = MSLive.viewFor(m); if (lv) m.views = m.views.concat(lv);
});
const BY_SLUG = Object.fromEntries(MICROBES.map(m => [m.slug, m]));
{
  const names = new Set();
  MICROBES.forEach(m => { if (!m.sci) return; const w = m.name.split(' '); names.add(m.name.replace(/\s*\(.*\)/, '')); if (w[1]) names.add(w[0][0] + '\\. ' + w[1]); names.add(w[0]); });
  ['Bacillus sphaericus', 'Lysinibacillus', 'Rhizophagus irregularis', 'Funneliformis', 'Akanthomyces lecanii', 'Cordyceps fumosorosea', 'Serendipita indica', 'Lactiplantibacillus plantarum', 'Cereibacter sphaeroides', 'Heyndrickxia coagulans', 'Weizmannia coagulans', 'Ensifer meliloti', 'Trichormus azollae', 'Nostoc azollae', 'Linnemannia elongata', 'Paecilomyces lilacinus', 'Verticillium chlamydosporium', 'Gliocladium virens', 'Gliocladium roseum', 'Akanthomyces', 'K. pneumoniae', 'E. coli', 'P. bilaii', 'A. lecanii', 'Anabaena', 'Oscillatoria', 'Nostoc', 'Azolla', 'Gigaspora', 'Rhizobium', 'Bacillus', 'Paenibacillus', 'Pseudomonas', 'Pythium', 'Glomus', 'Mycoavidus cysteinexigens', 'Corticium salmonicolor', 'Rigidoporus lignosus', 'Salmonella', 'Purpureocillium', 'Pochonia', 'Trichoderma', 'Coniothyrium', 'P. oligandrum'].forEach(n => names.add(n.replace('.', '\\.')));
  const list = [...names].sort((a, b) => b.length - a.length).map(n => n.includes('\\.') ? n : n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  SCI_RE = new RegExp('\\b(' + list.join('|') + ')(?![a-z])', 'g');
  I18N.setNames(list);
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
const LBL_CTX = (() => { try { const c = document.createElement('canvas').getContext('2d'); c.font = '650 10.5px "Instrument Sans", system-ui, -apple-system, "Segoe UI", sans-serif'; return c; } catch (e) { return null; } })();
const lblW = l => LBL_CTX ? Math.max(LBL_CTX.measureText(l).width, tw(l) * 5.9) : tw(l) * 5.9;
function wrapText(t, n) {
  if (I18N.wrap) return I18N.wrap(t, n);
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
    out.push({ pt, text: T(text) });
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
  if (d.magText) return T(d.magText) + (z > 1.05 ? ' · ' + T(`zoom ×${(Math.round(z * 10) / 10)}`) : '');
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
      const w = Math.max(...lines.map(lblW)) + 12, h = lines.length * lh + 5;
      const top = sy > 140 ? sy - h : sy - 13;
      const bx = an === 'start' ? sx - 4 : sx - w + 4;
      const ex = an === 'start' ? bx + w : bx, ey = top + Math.min(h, 17) / 2;
      const tx = bx + 5;
      L += `<path class="leadh" d="M${pt[0].toFixed(1)} ${pt[1].toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}"/><path class="lead" d="M${pt[0].toFixed(1)} ${pt[1].toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}"/><circle class="dot" cx="${pt[0].toFixed(1)}" cy="${pt[1].toFixed(1)}" r="2.4"/>`;
      L += `<rect class="pill" x="${bx.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${h}" rx="5"/><text class="lbl" x="${tx.toFixed(1)}" y="${(top + 12.5).toFixed(1)}">${lines.map((l, i) => `<tspan x="${tx.toFixed(1)}" dy="${i ? lh : 0}">${esc(l)}</tspan>`).join('')}</text>`;
    });
    s += `<g class="labels" data-noi18n>${L}</g>`;
    const mt = magText(d, z), sb = scaleBar(d.px * z);
    s += `<rect x="${CX - Math.max(52, tw(mt) * 3 + 8)}" y="9" width="${Math.max(104, tw(mt) * 6 + 16)}" height="17" rx="8.5" fill="#1E1A16" opacity=".82"/><text x="${CX}" y="21" text-anchor="middle" class="lblm">${esc(mt)}</text>`;
    const bw = Math.max(sb.len, 40) + 20;
    s += `<rect x="${(CX - bw / 2).toFixed(1)}" y="244" width="${bw.toFixed(1)}" height="28" rx="8" fill="#1E1A16" opacity=".82"/><rect class="bar" x="${(CX - sb.len / 2).toFixed(1)}" y="250" width="${sb.len.toFixed(1)}" height="4"/><text x="${CX}" y="267" text-anchor="middle" class="lblm">${sb.txt}</text>`;
  }
  const label = opts.aria ? T(opts.aria) : opts.aria === "" ? "" : `${T(m.name)}, ${T(view.label)}${MODES[mode] ? ', ' + T(MODES[mode]) : ''}`;
  return `<svg class="il${opts.cls ? ' ' + opts.cls : ''}" viewBox="0 0 340 284" data-stain="${mode}" data-gram="${d.gram || ''}" role="img" aria-label="${esc(label)}" data-noi18n xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}

/* ---------- Fact helpers ---------- */
const FN = { antifungal: 'Fights fungal disease', biocontrol: 'Biocontrol', root: 'Root growth', pgpr: 'Plant growth promoter', compost_activator: 'Compost starter', stress_tolerance: 'Stress tolerance', phytohormone: 'Plant hormones', nematode_control: 'Nematode control', phosphate: 'Frees phosphorus', p_solubiliser: 'Frees phosphorus', potassium: 'Frees potassium', insect_control: 'Kills pest insects', nitrogen_fixation: 'Fixes nitrogen', bioremediation: 'Breaks down pollutants', mycorrhizal: 'Mycorrhiza-related', photosynthetic: 'Photosynthetic', mineral_solubiliser: 'Dissolves minerals', nitrogen_cycling: 'Nitrogen cycling', soil_health: 'Soil health', pathogen: 'Causes crop disease', spoiler: 'Spoils ferments' };
const OXY = { aerobic: 'Needs oxygen', facultative: 'With or without oxygen', microaerophilic: 'Likes a little oxygen', anaerobic: 'No oxygen', aerotolerant: 'Tolerates oxygen but does not use it' };
const cap1 = s => s ? s[0].toUpperCase() + s.slice(1) : s;
// Best can be one value or a range (opt to optHi, e.g. 28-30 °C)
const bestTxt = (o, unit) => (typeof o.optHi === 'number' && o.optHi !== o.opt ? `${o.opt}–${o.optHi}` : `${o.opt}`) + unit;
function rangeBar(o, min, max, unit) {
  const p = v => ((v - min) / (max - min) * 100).toFixed(1) + '%', hiB = typeof o.optHi === 'number' ? o.optHi : o.opt;
  return `<div class="range" aria-hidden="true"><i style="left:${p(o.min)};width:calc(${p(o.max)} - ${p(o.min)})"></i><em style="left:${p(o.opt)}${hiB > o.opt ? `;margin-left:0;width:calc(${p(hiB)} - ${p(o.opt)})` : ''}"></em></div><div class="range-l"><span>${o.min}${unit}</span><span>best ${bestTxt(o, unit)}</span><span>${o.max}${unit}</span></div>`;
}
const WARN_IC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 2 20h20L12 3z"/><path d="M12 10v4M12 17.5v.01"/></svg>';

/* ---------- State ---------- */
const state = { tab: 'scope', m: MICROBES.find(m => m.name === 'Bacillus subtilis') || MICROBES[0], view: null, mode: null, zoom: 1, labels: true, still: false, kind: 'all', job: 'any', q: '', side: 'good' };

/* ---------- Theme: Auto follows the phone; Light or Dark overrides it (stored on this device) ---------- */
const THEME_ICON = {
  auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" stroke="none"/></svg>',
  light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>',
  dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/></svg>'
};
const THEME_LABEL = { auto: 'Theme: automatic (follows your phone). Tap for light.', light: 'Theme: light. Tap for dark.', dark: 'Theme: dark. Tap for automatic.' };
let THEME = 'auto'; try { const t = localStorage.getItem('ms-theme'); if (t === 'light' || t === 'dark') THEME = t; } catch (e) {}
function applyTheme(t, save) {
  THEME = t; const r = document.documentElement;
  if (t === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t);
  if (save) { try { if (t === 'auto') localStorage.removeItem('ms-theme'); else localStorage.setItem('ms-theme', t); } catch (e) {} }
  document.querySelectorAll('[data-theme-btn]').forEach(b => { b.innerHTML = THEME_ICON[t]; b.setAttribute('aria-label', THEME_LABEL[t]); b.title = THEME_LABEL[t].split('.')[0]; });
}
document.querySelectorAll('[data-theme-btn]').forEach(b => b.addEventListener('click', () => {
  applyTheme({ auto: 'light', light: 'dark', dark: 'auto' }[THEME], true);
  const say = document.getElementById('dkSay'); if (say) say.textContent = THEME_LABEL[THEME].split('.')[0];
}));
applyTheme(THEME, false);
// another open MicrobeScope window changed the theme: follow it
addEventListener('storage', e => { if (e.key === 'ms-theme' || e.key === null) { const t = e.newValue; applyTheme(t === 'light' || t === 'dark' ? t : 'auto', false); } });

// How far along a slider is, for the filled part of the track (WebKit has no ::range-progress)
function rangeFill(el) { if (!el) return; const lo = +el.min || 0, hi = +el.max || 100; el.style.setProperty('--pct', ((el.value - lo) / (hi - lo) * 100).toFixed(1) + '%'); }
addEventListener('input', e => { if (e.target.type === 'range') rangeFill(e.target); });

/* ---------- Share sheet: QR code, WhatsApp, copy link (as in the Soil Recovery app) ---------- */
const APP_URL = 'https://stanleywoosweeleong.github.io/microbescope/';
const SHARE_MSG = 'MicrobeScope: see what farm microbes and crop pathogens look like under the microscope, with sourced facts. Works offline.';
let shareReturn = null, shareFromSheet = false;
// everything behind the share sheet, so keyboard focus cannot leave it
const shareParts = () => [...document.body.children].filter(el => el.id !== 'shareDlg' && el.tagName !== 'SCRIPT');
function setShareStatus(msg, err) { const st = document.getElementById('shareStatus'); st.classList.toggle('err', !!err); st.textContent = msg; }
function openShare() {
  const sh = document.getElementById('dkSheet');
  shareFromSheet = !!(sh && !sh.hidden);
  shareReturn = shareFromSheet ? document.getElementById('dkWhere') : document.activeElement;
  if (sh && !sh.hidden && typeof dkSheet === 'function') dkSheet(false);
  document.getElementById('shareWa').href = 'https://wa.me/?text=' + encodeURIComponent(T(SHARE_MSG) + ' ' + APP_URL);
  let canNative = false; try { canNative = !!navigator.share && window.top === window; } catch (e) {}
  document.getElementById('shareMore').hidden = !canNative; setShareStatus('');
  const tip = document.getElementById('dkTip'); if (tip) tip.hidden = true;
  shareParts().forEach(el => { el.dataset.shareInert = el.inert ? '1' : ''; el.inert = true; });
  document.getElementById('shareDlg').hidden = false;
  setTimeout(() => document.getElementById('shareClose').focus(), 30);
}
function closeShare() {
  const d = document.getElementById('shareDlg'); if (d.hidden) return; d.hidden = true;
  shareParts().forEach(el => { el.inert = el.dataset.shareInert === '1'; delete el.dataset.shareInert; });
  // opened from the Go to sheet: go back to the sheet, not the page behind it
  if (shareFromSheet && typeof dkSheet === 'function' && !document.getElementById('dock').hidden) { shareFromSheet = false; dkSheet(true); return; }
  shareFromSheet = false;
  // the button that opened Share may have been hidden since (e.g. the dock after a rotate to desktop width)
  let back = shareReturn;
  if (!back || !back.isConnected || !back.getClientRects().length) back = [...document.querySelectorAll('[data-share-btn]')].find(b => b.getClientRects().length);
  if (back && back.focus) back.focus({ preventScroll: true });
}
document.querySelectorAll('[data-share-btn]').forEach(b => b.addEventListener('click', openShare));
document.getElementById('shareClose').addEventListener('click', closeShare);
document.getElementById('shareDlg').addEventListener('click', e => { if (e.target.id === 'shareDlg') closeShare(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.getElementById('shareDlg').hidden) { e.stopImmediatePropagation(); closeShare(); } }, true);
document.getElementById('shareCopy').addEventListener('click', () => {
  const el = document.getElementById('shareUrl');
  const fallback = () => { el.focus(); const r = document.createRange(); r.selectNodeContents(el); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
    setShareStatus(ok ? 'Link copied' : "Couldn't copy automatically. The link is selected; copy it from there.", !ok); };
  try { navigator.clipboard.writeText(APP_URL).then(() => setShareStatus('Link copied'), fallback); } catch (e) { fallback(); }
});
document.getElementById('shareMore').addEventListener('click', () => { navigator.share({ title: 'MicrobeScope', text: T(SHARE_MSG), url: APP_URL }).catch(() => {}); });

/* ---------- Slide tray ---------- */
const KINDS = [['all', 'All'], ['bacterium', 'Bacteria'], ['actino', 'Actinomycetes'], ['fungus', 'Fungi'], ['yeast', 'Yeasts'], ['virus', 'Viruses'], ['animal', 'Nematodes'], ['other', 'Others']];
const JOBS = { good: [['any', 'Any job'], ['nitrogen_fixation', 'Fix nitrogen'], ['phosphate', 'Free phosphorus'], ['antifungal', 'Fight disease'], ['insect_control', 'Kill insects'], ['nematode_control', 'Nematodes'], ['mycorrhizal', 'Mycorrhiza'], ['compost_activator', 'Compost']], bad: [['any', 'All'], ['pathogen', 'Crop diseases'], ['spoiler', 'Ferment spoilers']] };
/* Beneficial microbes and pathogens are kept apart; a few AMIS microbes are both. */
const isBad = m => (m.amis.functions || []).some(f => f === 'pathogen' || f === 'spoiler');
const isGood = m => typeof m.id === 'number' || !isBad(m);
const onSide = (m, side) => side === 'bad' ? isBad(m) : isGood(m);
function renderSideCtl() {
  const n = side => MICROBES.filter(m => onSide(m, side)).length;
  $('#side').innerHTML = [['good', 'Beneficial'], ['bad', 'Pathogens']].map(([k, l]) => `<button type="button" data-side="${k}" aria-pressed="${state.side === k}">${l}<small>${n(k)} ${k === 'good' ? 'farm helpers' : 'diseases & spoilers'}</small></button>`).join('');
  $('#jobs').innerHTML = JOBS[state.side].map(([k, l]) => `<button type="button" data-job="${k}" aria-pressed="${k === state.job}">${l}</button>`).join('');
  const kinds = KINDS.filter(([k]) => k === 'all' || MICROBES.some(m => onSide(m, state.side) && kindOf(m, k)));
  if (!kinds.some(([k]) => k === state.kind)) state.kind = 'all';
  $('#kinds').innerHTML = kinds.map(([k, l]) => `<button type="button" data-kind="${k}" aria-pressed="${k === state.kind}">${l}</button>`).join('');
}
// Phones and tablets: two big pickers instead of rows of chips. Each choice shows how many microbes it would leave.
function renderPickers() {
  const count = (key, val) => { const keep = state[key]; state[key] = val; const n = MICROBES.filter(matches).length; state[key] = keep; return n; };
  const fill = (sel, out, key, opts) => {
    sel.innerHTML = opts.map(([k, l]) => { const n = count(key, k), on = k === state[key]; return `<option value="${k}"${on ? ' selected' : ''}${!n && !on ? ' disabled' : ''}>${l} (${n})</option>`; }).join('');
    const cur = opts.find(([k]) => k === state[key]) || opts[0];
    out.textContent = cur[1]; sel.closest('.pick').classList.toggle('on', cur[0] !== 'all' && cur[0] !== 'any');
  };
  fill($('#pkKind'), $('#pkKindV'), 'kind', [...$('#kinds').querySelectorAll('button')].map(b => [b.dataset.kind, b.dataset.en || (b.dataset.en = b.textContent)]));
  fill($('#pkJob'), $('#pkJobV'), 'job', JOBS[state.side]);
}
function setSide(side) { if (state.side === side) return; state.side = side; state.job = 'any'; renderSideCtl(); renderTray(); }
const KIND_GROUPS = { fungus: ['fungus', 'oomycete'], bacterium: ['bacterium', 'mix', 'phytoplasma'], virus: ['virus', 'viroid'], other: ['protist', 'alga', 'plant'] };
const kindOf = (m, k) => (KIND_GROUPS[k] || [k]).includes(m.group);
// translated search text, built once per microbe per language (cleared when the language changes)
let HAY2 = new WeakMap();
I18N.onChange(() => { HAY2 = new WeakMap(); });
function matches(m) {
  if (!onSide(m, state.side)) return false;
  if (state.kind !== 'all' && !kindOf(m, state.kind)) return false;
  const f = m.amis.functions || [];
  if (state.job !== 'any') {
    const ok = state.job === 'phosphate' ? f.some(x => x === 'phosphate' || x === 'p_solubiliser') : state.job === 'antifungal' ? f.some(x => x === 'antifungal' || x === 'biocontrol') : f.includes(state.job);
    if (!ok) return false;
  }
  if (state.q) {
    const hay = (m.name + ' ' + m.look + ' ' + (m.renamed || '') + ' ' + (m.fw || []).map(f => f.disease + ' ' + f.sci + ' ' + f.crops.join(' ')).join(' ') + ' ' + f.map(x => FN[x] || x).join(' ') + (f.some(x => x === 'phosphate' || x === 'p_solubiliser') ? ' psb phosphate-solubilising' : '') + (f.includes('mycorrhizal') ? ' amf arbuscular mycorrhizal' : '') + ' ' + (m.amis.genus || '')).toLowerCase();
    const hay2 = I18N.lang() === 'en' ? '' : HAY2.get(m) || HAY2.set(m, [I18N.name(m.name), T(m.name), T(m.look), T(GROUP_LABEL[m.group] || ''), ...(m.fw || []).map(f => T(f.disease)), ...f.map(x => T(FN[x] || x))].join(' ').toLowerCase()).get(m);
    if (!state.q.toLowerCase().split(/\s+/).every(w => hay.includes(w) || hay2.includes(w))) return false;
  }
  return true;
}
const PSB_CAUTION = 'Buy only a registered PSB product: a few Pseudomonas and Burkholderia species can infect people.';
let thumbObs = null;
function renderTray() {
  const list = MICROBES.filter(matches);
  const psb = state.side === 'good' && (state.job === 'phosphate' || /\b(psb|phosph)/i.test(state.q || ''));
  const note = $('#trayNote'); if (note) { note.hidden = !psb; if (psb) note.innerHTML = sciText(PSB_CAUTION); }
  $('#trayCount').textContent = `${list.length} of ${MICROBES.filter(m => onSide(m, state.side)).length} ${state.side === 'good' ? 'beneficial microbes' : 'pathogens'}`;
  const ul = $('#trayList');
  ul.innerHTML = list.length ? list.map(m => `<li><button type="button" data-slug="${m.slug}"${m === state.m ? ' aria-current="true"' : ''}><span class="thumb" data-thumb="${m.slug}"></span><span><span class="nm"${m.sci ? '' : ' style="font-style:normal"'}>${esc(m.name)}</span>${I18N.name(m.name) ? `<span class="tcn" data-noi18n>${esc(I18N.name(m.name))}</span>` : ''}<span class="lk">${esc(m.look)}</span>${isGood(m) && isBad(m) ? `<span class="both">${state.side === 'good' ? 'Also causes a crop disease' : 'Also sold as a farm microbe'}</span>` : ''}</span></button></li>`).join('') : '<li class="empty">No microbe matches. Try another word or clear the filters.</li>';
  renderPickers();
  if (thumbObs) thumbObs.disconnect();
  thumbObs = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fillThumb(e.target); thumbObs.unobserve(e.target); } }), { root: null, rootMargin: '200px' }) : null;
  ul.querySelectorAll('[data-thumb]').forEach(t => thumbObs ? thumbObs.observe(t) : fillThumb(t));
  dkPaint();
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
  state.mode = null; state.zoom = 1; state.temp = null;
  renderStage(); markTray(); writeHash(); dkPaint();
}
function markTray() { document.querySelectorAll('#trayList button').forEach(b => b.toggleAttribute('aria-current', b.dataset.slug === state.m.slug)); const cur = $('#trayList button[aria-current]'); if (cur) cur.setAttribute('aria-current', 'true'); }
function curView() { return state.view === '3d' && model3(state.m) ? { id: '3d', label: '3D model' } : state.m.views.find(v => v.id === state.view) || state.m.views[0]; }
/* ---------- 3D models ---------- */
const M3 = new Map();
let inst3d = null;
function model3(m) {
  if (!window.MS3D) return null;
  if (!M3.has(m.id)) { const d = drawing(m, m.views[0]); M3.set(m.id, MS3D.modelFor(m, { field: d.field, gram: d.gram })); }
  return M3.get(m.id);
}
function render3D() {
  const m = state.m, mod = model3(m);
  if (inst3d && inst3d.m === m && inst3d.el.isConnected) { inst3d.setZoom(state.zoom); }
  else {
    if (inst3d) inst3d.stop();
    inst3d = MS3D.mount($('#eyepiece'), mod, { title: '3D model · ' + m.size.split(';')[0], zoom: state.zoom, aria: `A 3D model of ${m.name}` });
    inst3d.m = m;
  }
  $('#zoomOut').textContent = '×' + state.zoom.toFixed(1); $('#zoom').value = state.zoom; rangeFill($('#zoom'));
  $('#labels').parentElement.hidden = true; $('#stains').parentElement.hidden = true; $('#modeNote').hidden = true; $('#stillWrap').hidden = true; $('#tempWrap').hidden = true;
  /* built from pieces so each part's sentence is translated once, not once per microbe */
  const bits = [fmt('A {0}D model of {1}.', [3, m.sci ? `<i>${esc(m.name)}</i>` : esc(T(m.name))]).replace(/\.(<\/i>)?\.$/, '.$1'), ...mod.parts.map(p => esc(T(p[1] + '.'))), mod.colour ? esc(T(mod.colour)) : '', esc(T('Drag it, or use the arrow keys, to turn it. Shapes are simplified and parts are not to scale.'))].filter(Boolean);
  $('#cap').setAttribute('data-noi18n', ''); $('#cap').innerHTML = bits.join(I18N.lang().startsWith('zh') ? '' : ' ');
}
function renderEyepiece() {
  if (curView().id === '3d') return render3D();
  if (inst3d) { inst3d.stop(); inst3d = null; }
  $('#labels').parentElement.hidden = false;
  const m = state.m, v = curView(), d = drawing(m, v);
  if (!state.mode || !d.modes.includes(state.mode)) state.mode = d.modes[0];
  $('#eyepiece').innerHTML = eyepiece(m, v, state.mode, state.zoom, { cls: (state.labels ? '' : 'nolabels') + (state.still ? ' still' : '') });
  $('#zoomOut').textContent = '×' + state.zoom.toFixed(1);
  $('#zoom').value = state.zoom; rangeFill($('#zoom'));
  // stain buttons
  const seg = $('#stains');
  seg.parentElement.hidden = d.modes.length < 2;
  seg.innerHTML = d.modes.map(md => `<button type="button" data-mode="${md}" aria-pressed="${md === state.mode}">${esc(MODES[md] || md)}</button>`).join('');
  const note = NOTES[state.mode];
  $('#modeNote').hidden = !note || d.modes.length < 2;
  $('#modeNote').textContent = note || '';
  if (state.mode === 'gram' && note) $('#modeNote').insertAdjacentHTML('beforeend', ` <a href="#/about/gram" data-noi18n>${esc(T('What do purple and pink mean?'))}</a>`);
  const moving = /class="u (mv|gl)|an-(grow|flow|pose)/.test(d.field) && (state.mode === 'live' || state.mode === 'natural');
  $('#stillWrap').hidden = !moving;
  renderTemp(moving, d);
  $('#cap').removeAttribute('data-noi18n'); $('#cap').innerHTML = sciText(v.cap || '') + (d.note ? ` <span class="small-note">${esc(d.note)}</span>` : '');
}
/* Temperature: swimming speed follows the published growth range (min, best, max), shown only when all three are known. */
function tempState(t, T) {
  if (t < T.min) return { sp: 0, k: 'cold' };
  if (t > T.max) return { sp: 0, k: 'hot' };
  const lo = T.opt, hi = typeof T.optHi === 'number' ? T.optHi : T.opt;
  const f = t < lo ? (t - T.min) / Math.max(1, lo - T.min) : t > hi ? (T.max - t) / Math.max(1, T.max - hi) : 1;
  const best = hi > lo ? t >= lo && t <= hi : Math.abs(t - lo) <= 2;
  return { sp: 0.15 + 0.85 * f, k: best ? 'best' : t < lo ? 'cool' : 'warm' };
}
function renderTemp(moving, d) {
  const T = state.m.amis.temp, wrap = $('#tempWrap');
  wrap.hidden = !(moving && T);
  const svg = $('#eyepiece svg');
  if (wrap.hidden) return;
  if (state.temp == null) state.temp = Math.round(T.opt);
  const t = state.temp, st = tempState(t, T);
  $('#temp').value = t; rangeFill($('#temp')); $('#tempOut').textContent = t + ' °C';
  wrap.style.setProperty('--t-col', st.k === 'cold' ? '#4A7FC1' : st.k === 'hot' ? '#C2452D' : st.k === 'best' ? '#3E8E55' : '#B5802A');
  if (svg) {
    svg.style.setProperty('--sp', Math.max(st.sp, 0.05).toFixed(2));
    svg.classList.toggle('frozen', st.sp === 0);
    svg.classList.toggle('cold', st.k === 'cold'); svg.classList.toggle('hot', st.k === 'hot');
  }
  const sporer = state.m.views.some(v => drawing(state.m, v).modes.includes('spore'));
  const rng = `It grows between ${T.min} and ${T.max} °C, best at ${bestTxt(T, ' °C')}.`;
  $('#tempNote').innerHTML = {
    cold: `<b>Too cold.</b> Below ${T.min} °C the cells stop swimming and stop dividing. Most survive and start again when it warms up. ${rng}`,
    hot: `<b>Too hot.</b> Above ${T.max} °C the cells stop. ${sporer ? 'Spore-formers like this one turn into heat-proof spores and wait.' : 'Most cells die if it stays this hot, so keep products and brews out of the sun.'} ${rng}`,
    best: `<b>Best temperature.</b> Cells swim fastest and divide fastest here. ${rng}`,
    cool: `<b>Cooler than best.</b> Cells slow down, and so does growth. ${rng}`,
    warm: `<b>Warmer than best.</b> Cells slow down as heat starts to stress them. ${rng}`
  }[st.k];
}
function renderStage() {
  const m = state.m, a = m.amis, v = curView();
  const sideTag = isGood(m) && isBad(m) ? ['good', 'Beneficial, but can cause disease'] : isBad(m) ? ['bad', (m.amis.functions || []).includes('spoiler') && !(m.amis.functions || []).includes('pathogen') ? 'Ferment spoiler' : 'Crop pathogen'] : ['good', 'Beneficial'];
  if (a.F && a.F.safety && a.F.safety.level === 'high') sideTag.splice(0, 2, 'bad', 'Human health risk: not for farm use');
  $('#tag').innerHTML = `${esc(GROUP_LABEL[m.group] || '')} · <span class="sidetag ${sideTag[0]}">${sideTag[1]}</span>`;
  const cn = I18N.name(m.name);
  $("#name").innerHTML = (m.sci ? `<i>${esc(m.name)}</i>` : cn ? `<span data-noi18n>${esc(m.name)}</span>` : esc(m.name)) + (cn ? ` <span class="cname" data-noi18n>${esc(cn)}</span>` : '');
  $('#name').style.fontStyle = 'normal';
  $('#renamed').hidden = !m.renamed; $('#renamed').innerHTML = m.renamed ? sciText(m.renamed) : '';
  $('#look').textContent = m.look;
  $('#views').innerHTML = m.views.map(x => `<button type="button" data-view="${x.id}" aria-pressed="${x.id === v.id}">${esc(x.label)}</button>`).join('') + (model3(m) ? `<button type="button" data-view="3d" aria-pressed="${v.id === '3d'}">3D model</button>` : '');
  $('#views').parentElement.hidden = m.views.length < 2 && !model3(m);
  renderEyepiece();
  // facts
  const d0 = drawing(m, m.views[0]);
  if (a.F) { $('#info').innerHTML = factsHtml(m, a.F, d0); wideFacts($('#info')); document.title = T(m.name) + ' · MicrobeScope'; return; }
  if (typeof m.id === 'number') { $('#info').innerHTML = `<div class="sec"><div class="facts"><div class="fact"><b>Size</b><span>${esc(m.size)}</span></div></div></div>${sprayHtml(m)}<div class="sec"><p class="small-note">We have not finished checking the farm facts for this microbe against published sources, so none are shown yet. The drawing and size are from microscopy references.</p></div>`; wideFacts($('#info')); document.title = T(m.name) + ' · MicrobeScope'; return; }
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
  if (typeof m.id === 'number') H += sprayHtml(m);
  if (a.temp || a.ph) H += `<div class="sec"><h3>Where it grows best</h3><div class="facts">${a.temp ? `<div class="fact"><b>Temperature</b>${rangeBar(a.temp, 0, 60, '°C')}</div>` : ''}${a.ph ? `<div class="fact"><b>Soil pH</b>${rangeBar(a.ph, 3, 10, '')}</div>` : ''}</div></div>`;
  if (a.application && a.application.length) H += `<div class="sec"><h3>How it is applied</h3><p>${a.application.map(esc).join(' · ')}</p>${a.paddy_niche ? `<p class="small-note" style="margin-top:6px">In rice paddies: ${esc(a.paddy_niche)}</p>` : ''}</div>`;
  if (a.documentedCrops && a.documentedCrops.length) H += `<div class="sec"><h3>Crops with records</h3><p>${a.documentedCrops.map(esc).join(', ')}</p></div>`;
  if (a.strains && a.strains.length) H += `<div class="sec"><h3>Known strains and products</h3><div class="strains">${a.strains.map(s => `<div data-noi18n><b class="mono">${esc(s.id)}</b> ${esc(s.product)} <span>· ${esc(s.company)}</span></div>`).join('')}</div><p class="small-note" style="margin-top:6px">Listed for identification only. Check that a product is registered in your country.</p></div>`;
  if (a.taxonomy && m.sci) H += `<div class="sec"><p class="tax" data-noi18n>${['kingdom', 'phylum', 'class', 'order', 'family'].map(k => a.taxonomy[k]).filter(Boolean).map(esc).join(' › ')} › <i>${esc(a.genus)}</i></p><p class="small-note" style="margin-top:4px">Farm facts from AMIS.</p></div>`;
  $('#info').innerHTML = H;
  wideFacts($('#info'));
  document.title = T(m.name) + ' · MicrobeScope';
}

function sprayHtml(m) {
    const ev = ADD_KEYS.map(k => [k, evidAdd(m, k)]).filter(x => x[1] && x[1].rating !== 'unknown');
    const nameOf = k => ADDS.find(x => x[0] === k)[1].split(' (')[0].toLowerCase();
    const grp = (lv, t) => { const ks = ev.filter(x => lv.includes(x[1].rating)).map(x => nameOf(x[0])); return ks.length ? `<div class="fact"><b>${t}</b><span>${esc(cap1(ks.join(', ')))}</span></div>` : ''; };
    const body = grp(['bad'], 'Keep away from') + grp(['care'], 'Use with care') + grp(['ok', 'good'], 'Mixes with');
    return `<div class="sec"><h3>In the spray tank</h3><div class="facts">${body || '<div class="fact"><b>Not tested</b><span>We found no published tank-mix tests for this microbe. Jar-test any mix first.</span></div>'}</div><p class="small-note" style="margin-top:6px">From published trials and product labels.</p><p style="margin-top:8px"><a href="#/mix/${m.slug}/-/none">Check a tank mix with it →</a></p></div>`;
}
/* Facts panel for AMIS-named microbes: every line comes from data/facts.js and shows its sources. */
const EVLEVEL = { field: ['Field trials', 'ev-field'], product: ['Registered product', 'ev-product'], greenhouse: ['Pot or greenhouse trials', 'ev-gh'], lab: ['Lab tests only', 'ev-lab'] };
const SAFE = { none: '', low: '', caution: 'warnbox', high: 'warnbox bad' };
function srcLinks(list) {
  if (!list || !list.length) return '';
  return `<span class="srcs">Sources: ${list.map(x => `<a data-noi18n href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title.length > 70 ? x.title.slice(0, 68) + '…' : x.title)}</a>`).join(' · ')}</span>`;
}
const numOr = v => typeof v === 'number';
function partRange(o, unit) {
  if (!o) return '';
  if (numOr(o.min) && numOr(o.opt) && numOr(o.max)) return null;
  const t = [numOr(o.min) ? `from ${o.min}${unit}` : '', numOr(o.max) ? `up to ${o.max}${unit}` : '', numOr(o.opt) ? `best near ${bestTxt(o, unit)}` : ''].filter(Boolean).join(', ');
  return t ? cap1(t) : '';
}
/* 'Ensifer meliloti (Dangeard 1926) Young 2003 (...)' -> 'Ensifer meliloti'. Returns '' for mixtures and notes. */
function binomial(nm) {
  const t = String(nm || '').match(/^([A-Z][a-z]+ [a-z]+(?: (?:var|subsp)\. [a-z]+)?)/);
  return t ? t[1] : '';
}
function factsHtml(m, F, d0) {
  const c = F.cell || {};
  const g = c.gram || d0.gram;
  const gram = g === 'pos' ? 'Gram-positive (purple)' : g === 'neg' ? 'Gram-negative (pink)' : g === 'var' ? 'Gram-variable' : null;
  const NOSRC = /^(no (source|measured|reliable)|not (listed|verified|given|found)|n\/a$)/i;
  const row = (k, v) => v && !NOSRC.test(String(v).trim()) ? `<div class="fact"><b>${k}</b><span>${sciText(cap1(String(v)))}</span></div>` : '';
  let H = `<div class="sec mix-why"><div class="facts">` + row('Size', c.size && !NOSRC.test(c.size.trim()) ? c.size : m.size && m.size + ' (approximate, as drawn; no sourced measurement found)') + row('Gram stain', gram) + row('Shape', [c.shape, c.arrangement].filter(Boolean).join(', ')) + row('Spores', c.spores) + row('Moves', c.motility) + row('Colony', c.colony) + row('Oxygen', OXY[F.oxygen] || F.oxygen) + row('Lives in', F.habitat) + `</div>${srcLinks(c.sources)}</div>`;
  const cur = binomial(F.name);
  if (F.nameNote || (cur && cur !== binomial(F.amisName))) H += `<div class="sec"><p class="small-note">${cur && cur !== binomial(F.amisName) ? `Current name: <i>${esc(cur)}</i>. ` : ''}${sciText(F.nameNote)}</p></div>`;
  if (m.extra) H += `<div class="sec"><p>${sciText(m.extra)}</p></div>`;
  const S = F.safety;
  if (S && (S.human_health || S.advice)) H += `<div class="sec"><div class="${SAFE[S.level] || 'warnbox'} safety">${S.level === 'caution' || S.level === 'high' ? WARN_IC : ''}<div><span><b>Safety${S.risk_group ? ` · ${esc(S.risk_group)}` : ''}:</b> ${sciText(S.human_health || '')}${S.regulatory ? ` ${sciText(S.regulatory)}` : ''}</span>${S.advice ? `<br><span><b>Advice:</b> ${sciText(S.advice)}</span>` : ''}${srcLinks(S.sources)}</div></div></div>`;
  if (m.extraWarn) H += `<div class="sec"><div class="warnbox">${WARN_IC}<div><b>Handle with care:</b> ${sciText(m.extraWarn)}</div></div></div>`;
  if (F.roles.length) H += `<div class="sec mix-why"><h3>What it does on the farm</h3><div class="facts">${F.roles.map(r => { const e = EVLEVEL[r.evidence]; return `<div class="fact"><b>${sciText(cap1(r.role))}${e ? ` <span class="ev ${e[1]}">${e[0]}</span>` : ''}</b><span><span>${sciText(r.text)}</span>${srcLinks(r.sources)}${/phosph/i.test(r.role) ? `<span class="psb-note">${sciText(PSB_CAUTION)}</span>` : ''}</span></div>`; }).join('')}</div><p class="small-note" style="margin-top:6px">The label shows the strongest evidence we found: field trials, a registered product, pot trials, or lab tests only.</p></div>`;
  if (typeof m.id === 'number') H += sprayHtml(m);
  const gr = F.growth, a = m.amis;
  const tP = partRange(gr.temp, ' °C'), pP = partRange(gr.ph, '');
  if (a.temp || a.ph || tP || pP || gr.note) H += `<div class="sec mix-why"><h3>Where it grows best</h3><div class="facts">${a.temp ? `<div class="fact"><b>Temperature</b>${rangeBar(a.temp, 0, 60, '°C')}</div>` : tP ? row('Temperature', tP) : ''}${a.ph ? `<div class="fact"><b>pH</b>${rangeBar(a.ph, 3, 10, '')}</div>` : pP ? row('pH', pP) : ''}</div>${gr.note ? `<p class="small-note" style="margin-top:6px">${sciText(gr.note)}</p>` : ''}${srcLinks(gr.sources)}</div>`;
  if (F.applied) H += `<div class="sec mix-why"><h3>How it is applied</h3><p>${sciText(F.applied.text)}</p>${srcLinks(F.applied.sources)}</div>`;
  if (F.crops) H += `<div class="sec mix-why"><h3>Crops with published records</h3><p>${F.crops.list.map(esc).join(', ')}</p>${srcLinks(F.crops.sources)}</div>`;
  if (F.products.length) H += `<div class="sec mix-why"><h3>Known strains and products</h3><div class="strains">${F.products.map(p => `<div><b data-noi18n>${esc(p.product)}</b>${p.strain ? ` <span class="mono" data-noi18n>${esc(p.strain)}</span>` : ''}${p.company ? ` <span data-noi18n>· ${esc(p.company)}</span>` : ''}${p.note ? ` <span>· ${sciText(p.note)}</span>` : ''}${p.source ? ` <a class="srcs" style="display:inline" href="${esc(p.source.url)}" target="_blank" rel="noopener">source</a>` : ''}</div>`).join('')}</div><p class="small-note" style="margin-top:6px">Listed for identification only. Check that a product is registered in your country.</p></div>`;
  const T = F.taxonomy;
  H += `<div class="sec">${T && m.sci ? `<p class="tax" data-noi18n>${['kingdom', 'phylum', 'class', 'order', 'family'].map(k => T[k]).filter(Boolean).map(esc).join(' › ')} › <i>${esc(a.genus)}</i></p>` : ''}<p class="small-note" style="margin-top:4px">Facts researched from published papers, culture collections, biosafety lists and product labels. ${typeof m.id === 'number' ? 'Only the name comes from AMIS.' : 'Not in the AMIS microbe list; named in the Soil Recovery app.'}</p></div>`;
  return H;
}

/* Long facts (or ones holding a range bar) span the full row of the facts grid */
function wideFacts(root) {
  if (!root) return;
  root.querySelectorAll('.fact').forEach(f => f.classList.toggle('wide', !!f.querySelector('.range') || f.textContent.trim().length > 48));
}

/* Scroll the slide tray's own list to the current microbe without moving the page
   (scrollIntoView would also scroll the page, which on a phone jumps to the list). */
function revealInTray(btn, center) {
  const ul = $('#trayList'); if (!btn || !ul) return;
  // the scroller is the list itself (desktop), or the whole sheet (phones)
  const sc = ul.scrollHeight > ul.clientHeight + 1 ? ul : ul.closest('.dk-sheet');
  if (!sc || sc.hidden || sc.scrollHeight <= sc.clientHeight + 1) return;
  const top = btn.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop, bot = top + btn.offsetHeight;
  if (center) { sc.scrollTop = top - (sc.clientHeight - btn.offsetHeight) / 2; return; }
  if (top < sc.scrollTop) sc.scrollTop = top - 6;
  else if (bot > sc.scrollTop + sc.clientHeight) sc.scrollTop = bot - sc.clientHeight + 6;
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
  // Phones get a narrow drawing: group names sit above their bars instead of in a left column.
  const compact = matchMedia('(max-width:600px)').matches;
  $('#ruler').classList.toggle('compact', compact);
  $('#ruler').dataset.compact = compact ? '1' : '';
  const W = compact ? 360 : 960, x0 = compact ? 8 : 150, x1 = W - (compact ? 8 : 20), lmin = -2, lmax = 3.4;
  const BH = compact ? 9 : 7, LANE = compact ? 12 : 9, TOP = compact ? 88 : 70;
  const X = um => x0 + (Math.log10(um) - lmin) / (lmax - lmin) * (x1 - x0);
  const rows = [['bacterium', 'Bacteria'], ['actino', 'Actinomycetes'], ['yeast', 'Yeasts'], ['fungus', 'Fungi (spores, parts)'], ['amf', 'Mycorrhizal spores'], ['animal', 'Nematodes'], ['virus', 'Viruses (electron microscope)']];
  let y = TOP, s = '';
  s += `<rect class="eye" x="${X(100)}" y="20" width="${x1 - X(100)}" height="100%"/>`;
  if (compact) {
    s += `<text x="${x1 - 4}" y="36" text-anchor="end" style="fill:var(--good);font-weight:700">Naked eye →</text>`;
    s += `<text x="${X(0.2) + 4}" y="56" style="fill:var(--muted)">← too small for a light microscope</text><line x1="${X(0.2)}" x2="${X(0.2)}" y1="42" y2="100%" stroke="var(--muted)" stroke-dasharray="3 4"/>`;
  } else {
    s += `<text x="${X(100) + 6}" y="36" style="fill:var(--good);font-weight:700">Visible to the naked eye →</text>`;
    s += `<text x="${X(0.2) + 4}" y="36" style="fill:var(--muted)">← too small for a light microscope</text><line x1="${X(0.2)}" x2="${X(0.2)}" y1="22" y2="100%" stroke="var(--muted)" stroke-dasharray="3 4"/>`;
  }
  const bars = [];
  rows.forEach(([g, name]) => {
    const ms = MICROBES.filter(m => (g === 'amf' ? /Glomus|Gigaspora|Scutellospora|Acaulospora|Entrophospora/.test(m.name) : g === 'fungus' ? (m.group === 'fungus' || m.group === 'oomycete') && !/Glomus|Gigaspora|Scutellospora|Acaulospora|Entrophospora/.test(m.name) : (m.group === g || (g === 'bacterium' && m.group === 'phytoplasma') || (g === 'virus' && m.group === 'viroid')))).map(m => ({ m, r: sizeRange(m) })).filter(o => o.r);
    const lanes = [];
    ms.sort((a, b) => a.r[0] - b.r[0]).forEach(o => {
      const a = X(o.r[0]) - 2, b = X(o.r[1]) + 2;
      let li = lanes.findIndex(end => end < a); if (li < 0) { li = lanes.length; lanes.push(0); }
      lanes[li] = b; o.lane = li;
    });
    if (compact) { s += `<text class="grp" x="${x0}" y="${y + 10}">${name}</text>`; y += 16; }
    const h = Math.max(lanes.length, 1) * LANE + 14;
    if (!compact) s += `<text class="grp" x="10" y="${y + 12}">${name}</text>`;
    s += `<line x1="${x0}" x2="${x1}" y1="${y + h - 4}" y2="${y + h - 4}" stroke="var(--line)"/>`;
    ms.forEach(o => { const a = X(o.r[0]), b = Math.max(X(o.r[1]), a + 4); Object.assign(o, { g, x: a, w: b - a, y: y + 4 + o.lane * LANE }); bars.push(o); s += `<rect class="bar" data-g="${g}" tabindex="0" role="button" aria-label="${esc(o.m.name)}: ${esc(o.m.size)}" data-slug="${o.m.slug}" x="${a.toFixed(1)}" y="${y + 4 + o.lane * LANE}" width="${(b - a).toFixed(1)}" height="${BH}" rx="${BH / 2}" fill="${g === 'bacterium' ? '#C24E78' : g === 'actino' ? '#5B3C99' : g === 'yeast' ? '#B5802A' : g === 'amf' ? '#3A57A8' : g === 'animal' ? '#8A6A3A' : g === 'virus' ? '#6A6A7A' : '#4E9F62'}"/>`; });
    y += h + 8;
  });
  // references
  const refs = [['Clay particle', 0.1, 2], ['Silt', 2, 50], ['Root hair (width)', 5, 20], ['Human hair (width)', 50, 100], ['Fine sand', 50, 250], ['Coarse sand', 250, 2000]];
  if (compact) { s += `<text class="grp" x="${x0}" y="${y + 10}">For comparison</text>`; y += 16; }
  else s += `<text class="grp" x="10" y="${y + 12}">For comparison</text>`;
  refs.forEach(([n, a, b], i) => {
    const yy = y + 4 + i * 14, xa = X(Math.max(a, 0.01)), xb = X(b);
    // On the narrow drawing, put the name left of bars that end near the right edge
    const lab = compact && xb > W * 0.62 ? `<text x="${(xa - 6).toFixed(1)}" y="${yy + 8}" text-anchor="end" style="font-size:10.5px">${n}</text>` : `<text x="${(xb + 6).toFixed(1)}" y="${yy + 8}" style="font-size:10.5px">${n}</text>`;
    s += `<rect class="ref" x="${xa.toFixed(1)}" y="${yy}" width="${(xb - xa).toFixed(1)}" height="8" rx="4" opacity=".45"/>${lab}`;
  });
  y += refs.length * 14 + 16;
  // axis
  s += `<line class="ax" x1="${x0}" x2="${x1}" y1="${y}" y2="${y}"/>`;
  [[0.01, '10 nm'], [0.1, '0.1 µm'], [1, '1 µm'], [10, '10 µm'], [100, '100 µm'], [1000, '1 mm']].forEach(([v, t], i, arr) => s += `<line class="ax" x1="${X(v)}" x2="${X(v)}" y1="${y}" y2="${y + 6}"/><text class="tk" x="${X(v)}" y="${y + 19}" text-anchor="${compact && i === 0 ? 'start' : compact && i === arr.length - 1 ? 'end' : 'middle'}">${t}</text>`);
  [0.2, 0.5, 2, 5, 20, 50, 200, 500, 2000].forEach(v => { if (Math.log10(v) <= lmax) s += `<line class="ax" x1="${X(v)}" x2="${X(v)}" y1="${y}" y2="${y + 3}"/>`; });
  const H = y + 30;
  $('#ruler').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Sizes of the microbes on a log scale from 0.1 micrometre to 2 millimetres">${s.replace('height="100%"', `height="${y - 20}"`).replace('y2="100%"', `y2="${y}"`)}</svg>`;
  const svgEl = $('#ruler svg');
  let cur = -1;
  // ‹ › step through every microbe from smallest to biggest (middle of its size range)
  const order = bars.map((o, i) => i).sort((a, b) => bars[a].r[0] * bars[a].r[1] - bars[b].r[0] * bars[b].r[1]);
  // A name label drawn on the chart next to the chosen bar
  const tip = (o) => {
    const old = $('#rlTip'); if (old) old.remove();
    const NS = 'http://www.w3.org/2000/svg', gEl = document.createElementNS(NS, 'g'); gEl.id = 'rlTip'; gEl.setAttribute('aria-hidden', 'true'); gEl.setAttribute('data-noi18n', '');
    const r = document.createElementNS(NS, 'rect'), t = document.createElementNS(NS, 'text');
    t.textContent = T(o.m.name); t.setAttribute('class', 'tiptx'); if (o.m.sci) t.setAttribute('font-style', 'italic');
    gEl.append(r, t); svgEl.appendChild(gEl);
    const fs = 12, pad = 7, tw = t.getComputedTextLength(), bw = tw + pad * 2, bh = fs + 10;
    let bx = o.x + o.w / 2 - bw / 2; bx = Math.max(4, Math.min(W - bw - 4, bx));
    let by = o.y - bh - 5; if (by < 4) by = o.y + BH + 5;
    r.setAttribute('x', bx); r.setAttribute('y', by); r.setAttribute('width', bw); r.setAttribute('height', bh); r.setAttribute('rx', 6); r.setAttribute('class', 'tipbox');
    t.setAttribute('x', bx + pad); t.setAttribute('y', by + bh / 2 + fs * 0.35);
  };
  const show = (i, scroll) => {
    const o = bars[i]; if (!o) return; cur = order.indexOf(i); const m = o.m;
    document.querySelectorAll('#ruler .bar').forEach(b => b.classList.toggle('on', b.dataset.slug === m.slug));
    tip(o);
    $('#rulerPick').classList.add('has');
    $('#rulerPick').innerHTML = `<span class="rp-sw" data-g="${o.g}"></span><span class="rp-txt"><b>${m.sci ? `<i>${esc(m.name)}</i>` : esc(m.name)}</b><span class="rp-size">${esc(m.size)}</span><span class="rp-look">${esc(m.look)}. <a href="#/m/${m.slug}">Look at it →</a></span></span><span class="rp-nav"><button type="button" class="rp-prev" aria-label="Next smaller microbe"${cur > 0 ? '' : ' disabled'}>‹</button><button type="button" class="rp-next" aria-label="Next bigger microbe"${cur < order.length - 1 ? '' : ' disabled'}>›</button></span>`;
    if (scroll) { const rb = svgEl.querySelector(`.bar[data-slug="${m.slug}"]`).getBoundingClientRect(); if (rb.top < 20 || rb.bottom > innerHeight - 220) window.scrollBy({ top: rb.top - innerHeight / 3, behavior: 'smooth' }); }
  };
  // Pick the bar nearest the tap, so a thumb does not have to hit a thin stripe exactly
  const nearest = e => {
    const pt = svgEl.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svgEl.getScreenCTM().inverse());
    let best = -1, bd = Infinity;
    bars.forEach((o, i) => { const dx = p.x < o.x ? o.x - p.x : p.x > o.x + o.w ? p.x - o.x - o.w : 0, dy = p.y < o.y ? o.y - p.y : p.y > o.y + BH ? p.y - o.y - BH : 0, d = dx * dx + dy * dy * 2; if (d < bd) { bd = d; best = i; } });
    return bd <= (compact ? 30 : 18) ** 2 ? best : -1;
  };
  $('#ruler').onclick = e => { const b = e.target.closest('.bar'); const i = b ? bars.findIndex(o => o.m.slug === b.dataset.slug) : nearest(e); if (i >= 0) show(i); };
  $('#ruler').onkeydown = e => { const b = e.target.closest('.bar'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); show(bars.findIndex(o => o.m.slug === b.dataset.slug)); } };
  $('#rulerPick').onclick = e => { if (e.target.closest('.rp-prev')) show(order[cur - 1], true); else if (e.target.closest('.rp-next')) show(order[cur + 1], true); };
  $('#rulerPick').classList.remove('has'); $('#rulerPick').textContent = compact ? 'Tap a bar, or near one, to see which microbe it is.' : 'Click a bar to see which microbe it is.';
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
  $('#quizFb').innerHTML = `<p><b>${ok ? 'Right!' : 'Not quite.'}</b> It is <i>${esc(quiz.cur.name)}</i>.</p><p>${esc(quiz.cur.look)}</p><p style="margin-top:6px"><a href="#/m/${quiz.cur.slug}">Open it in the microscope →</a></p>`;
  $('#quizScore').textContent = `${quiz.right} / ${quiz.n} right`;
  $('#quizNext').hidden = false; $('#quizNext').focus();
}

/* ---------- Tank mix ---------- */
const AMF_RE = /^(Glomus|Gigaspora|Scutellospora|Acaulospora|Rhizophagus|Funneliformis)\b/;
const ADDS = [
  ['none', 'Nothing else (plain water)'],
  ['chlorine', 'Chlorinated tap water', null],
  ['copper', 'Copper fungicide (copper oxychloride, hydroxide)', /copper/i, /copper/i],
  ['fungicide', 'Broad-spectrum fungicide (mancozeb, chlorothalonil, carbendazim)', /broad-spectrum fungicides/i, /synthetic fungicides/i],
  ['metalaxyl', 'Metalaxyl (fungicide for water moulds)', /metalaxyl/i],
  ['insecticide', 'Broad-spectrum insecticide', /insecticides/i],
  ['nematicide', 'Nematicide', /nematicides/i],
  ['antibiotic', 'Streptomycin (antibiotic spray)', /streptomycin/i],
  ['herbicide', 'Herbicide', /herbicides/i],
  ['urea', 'Urea or another strong nitrogen fertiliser', /urea|high-rate nitrogen|synthetic fertilisers/i, /nitrogen fertiliser|urea/i],
  ['nitrif', 'Nitrification inhibitor', /nitrification/i]
];
const PESTS = ['copper', 'fungicide', 'metalaxyl', 'insecticide', 'nematicide', 'antibiotic', 'herbicide'];
const MIXABLE = MICROBES.filter(m => typeof m.id === 'number').slice().sort((a, b) => a.name.localeCompare(b.name));
const mix = { a: null, b: null, c: 'none' };
const isFungal = m => (m.group === 'fungus' || m.group === 'yeast' || m.group === 'oomycete') && !AMF_RE.test(m.name);
const makesAntifungal = m => (m.group === 'bacterium' || m.group === 'actino') && m.amis.functions.includes('antifungal');
const gramOf = m => drawing(m, m.views[0]).gram;
/* ---- Published evidence (data/compat.js), checked against papers, extension guides and product labels ---- */
const EVID = window.MS_COMPAT || [];
const SYNONYM = { Rhizophagus: 'Glomus', Funneliformis: 'Glomus', Cordyceps: 'Isaria', Paecilomyces: 'Purpureocillium', Serendipita: 'Piriformospora', Verticillium: 'Lecanicillium', Bt: 'Bacillus thuringiensis', 'Rhizophagus irregularis': 'Glomus intraradices', 'Funneliformis mosseae': 'Glomus mosseae', 'Cordyceps fumosorosea': 'Isaria fumosorosea', 'Paecilomyces lilacinus': 'Purpureocillium lilacinum', 'Serendipita indica': 'Piriformospora indica', 'Verticillium lecanii': 'Lecanicillium lecanii', 'Azolla-Anabaena': 'Anabaena azollae', Azolla: 'Anabaena azollae' };
/* How closely an evidence term names this microbe: 3 species, 2 genus, 1 group, 0 no match. */
function termFit(term, m) {
  return Math.max(...term.replace(/\([^)]*\)/g, '').split(/\s*[\/,]\s*|\s+or\s+/).map(t => t.trim()).filter(Boolean).map(t => {
    t = SYNONYM[t] || t;
    const g0 = t.split(' ')[0]; let tg = SYNONYM[g0] ? SYNONYM[g0] + t.slice(g0.length) : t;
    const mg = m.name.split(' ')[0], mn = m.name.replace(/ (var|subsp)\. /, ' ');
    tg = tg.replace(/ (var|subsp)\. /, ' ');
    if (/^(all|all microbes|all biological agents|biological agents|microbial inoculants|biologicals?|biological products)$/i.test(tg)) return 0.5;
    if (/^(AMF|arbuscular mycorrhizal fungi|mycorrhiza[el]?)$/i.test(tg)) return AMF_RE.test(m.name) ? 1 : 0;
    if (/^(yeasts?)$/i.test(tg)) return m.group === 'yeast' ? 1 : 0;
    if (/^cyanobacteria$/i.test(tg)) return /^(Cyanobacteria|Anabaena)/.test(m.name) ? 1 : 0;
    if (/^(EM|effective microorganisms)/i.test(tg)) return /^(Consortium: )?EM\b/.test(m.name) ? 2 : 0;
    if (/^(nitrifiers|nitrifying bacteria)$/i.test(tg)) return /^(Nitrosomonas|Nitrobacter)/.test(m.name) ? 1 : 0;
    if (/^(rhizobia)$/i.test(tg)) return /^(Rhizobium|Bradyrhizobium|Sinorhizobium|Mesorhizobium)/.test(m.name) ? 1 : 0;
    if (/^(lactic acid bacteria|LAB)$/i.test(tg)) return /^Lactobacillus/.test(m.name) ? 1 : 0;
    if (/\bspp?\.?$/.test(tg) || !tg.includes(' ')) return mg === tg.split(' ')[0] ? 2 : /^(Rhizobium|Bradyrhizobium)$/.test(tg) && /^(Sinorhizobium|Mesorhizobium)/.test(mg) ? 1 : 0;
    return mn === tg || mn.startsWith(tg + ' ') ? 3 + tg.length / 1000 : 0;
  }), 0);
}
const ADD_KEYS = ['copper', 'fungicide', 'metalaxyl', 'insecticide', 'nematicide', 'antibiotic', 'herbicide', 'urea', 'nitrif', 'chlorine'];
function evidFor(A, B) {
  let best = null, bs = 0;
  EVID.forEach(e => {
    if (ADD_KEYS.includes(e.b)) return;
    const s1 = Math.min(termFit(e.a, A), termFit(e.b, B)), s2 = Math.min(termFit(e.a, B), termFit(e.b, A));
    const s = Math.max(s1, s2) && (Math.max(s1, s2) * 10 + (s1 >= s2 ? termFit(e.a, A) + termFit(e.b, B) : termFit(e.a, B) + termFit(e.b, A)));
    if (s > bs) { bs = s; best = e; }
  });
  return best;
}
function evidAdd(m, key) {
  let best = null, bs = 0;
  EVID.forEach(e => { if (e.b !== key) return; let s = termFit(e.a, m); if (s && e.rating !== 'unknown') s += 10; if (s > bs) { bs = s; best = e; } });
  return best;
}
const srcHtml = e => !e ? '' : (e.note && e.rating !== 'unknown' ? `<span class="srcs"><b>Evidence:</b> ${esc(e.note)}</span>` : '') + (e.sources && e.sources.length ? '<span class="srcs"><b>Sources:</b> ' + e.sources.map(s => `<a data-noi18n href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>`).join('; ') + '</span>' : '');
const STATE_OF = { good: 'ok', ok: 'ok', care: 'weak', bad: 'dead' };
/* What the additive does to one microbe: {lvl:'ok'|'care'|'bad', why, state, ev} */
function addEffect(m, key) {
  if (key === 'none') return null;
  const A = ADDS.find(x => x[0] === key), nm = m.name, e = evidAdd(m, key);
  if (e && e.rating !== 'unknown') {
    const lvl = e.rating === 'good' ? 'ok' : e.rating;
    return { lvl, state: e.state || STATE_OF[lvl], why: e.why, ev: e };
  }
  return { lvl: 'care', state: 'ok', unknown: true, ev: e, why: `We found no published test of ${nm} with ${A[1].split(' (')[0].toLowerCase()}. Do the jar test, or spray them a few days apart.` };
}
/* What the two microbes do to each other: {lvl, why, rel, prod, ev} */
function pairEffect(A, B) {
  if (A === B) return { lvl: 'ok', why: 'These are the same microbe.', rel: 'meet' };
  const e = evidFor(A, B);
  const tri = m => m.name.startsWith('Trichoderma');
  /* how the fight would look on a dish, if there is one */
  const fight = () => {
    if (tri(A) !== tri(B) && (tri(A) ? isFungal(B) : isFungal(A))) return { rel: 'over', prod: tri(A) ? 'a' : 'b' };
    if (makesAntifungal(A) || A.group === 'actino') return { rel: 'zone', prod: 'a' };
    if (makesAntifungal(B) || B.group === 'actino') return { rel: 'zone', prod: 'b' };
    return { rel: 'zone', prod: isFungal(B) ? 'a' : 'b' };
  };
  if (e && e.rating !== 'unknown') {
    const f = e.rating === 'bad' || e.rating === 'care' && /inhibit|zone|overgr|antagon|suppress|kill|parasit/i.test(e.why + ' ' + e.note) ? fight() : { rel: 'meet', prod: null };
    return Object.assign({ lvl: e.rating, why: e.why, ev: e }, f);
  }
  const f = (tri(A) !== tri(B) && (tri(A) ? isFungal(B) : isFungal(A))) || (makesAntifungal(A) && isFungal(B)) || (makesAntifungal(B) && isFungal(A)) ? fight() : { rel: 'meet', prod: null };
  return Object.assign({ lvl: 'care', unknown: true, ev: e, why: `We found no published test of ${A.name} with ${B.name}.` + (f.rel !== 'meet' ? ` ${tri(A) || tri(B) ? 'Trichoderma attacks many other fungi' : (makesAntifungal(A) ? A.name : B.name) + ' makes antifungal compounds'}, so a clash is possible.` : '') + ' Test them on one dish first, or apply them at different times or places.' }, f);
}
const PLATE_COL = [[/^Trichoderma/, '#4E9F62', 'fungus', '#B9D9A8'], [/^(Beauveria|Lecanicillium|Pochonia|Clonostachys|Piriformospora|Mortierella|Pythium|Hirsutella)/, '#F1EDDF', 'fungus', '#FFFFFF'], [/^Isaria/, '#E3B9C4', 'fungus'], [/^Metarhizium/, '#6E8B3D', 'fungus'], [/^Purpureocillium/, '#B48AB4', 'fungus'], [/^Aspergillus/, '#2E2B28', 'fungus', '#6A645A'], [/^Penicillium/, '#5D8F8A', 'fungus'], [/^Serratia/, '#C8443A', 'bact'], [/^(Rhodopseudomonas|Rhodobacter)/, '#B5473F', 'bact'], [/^(Cyanobacteria|Anabaena)/, '#3F7F4A', 'bact'], [/^Pseudomonas/, '#E8E4B4', 'bact'], [/^Chryseobacterium/, '#E8C04A', 'bact'], [/^Micromonospora/, '#D98A3A', 'bact'], [/^(Streptomyces|Nocardia|Frankia)/, '#CFCBC0', 'bact']];
function plateLook(m) {
  if (AMF_RE.test(m.name)) return { kind: 'fungus', fill: '#E6E1CF', state: 'nogrow', note: ': cannot grow on a dish' };
  const hit = PLATE_COL.find(x => x[0].test(m.name));
  if (hit) return { fill: hit[1], kind: hit[2], edge: hit[3], rings: /^Trichoderma/.test(m.name) ? '#2F7A45' : null, spot: /^Trichoderma/.test(m.name) ? '#2F7A45' : null, w: m.group === 'actino' ? 12 : null };
  return m.group === 'fungus' || m.group === 'oomycete' ? { kind: 'fungus', fill: '#E6E1CF', edge: '#F6F3E8' } : { kind: 'bact', fill: m.group === 'yeast' ? '#F0E6C8' : '#EFE8D6', edge: 'rgba(110,95,60,.5)' };
}
const shortName = m => m.sci && m.name.includes(' ') ? m.name.replace(/^(\w)\w+ /, '$1. ') : m.name;
/* A drop from the jar under the microscope: each microbe in one half of the field, each at its own magnification. */
function dropSvg(list) {
  const id = 'mx' + (UID++);
  let s = `<defs><clipPath id="${id}c"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath><radialGradient id="${id}v" cx="50%" cy="50%" r="50%"><stop offset="78%" stop-color="#000" stop-opacity="0"/><stop offset="100%" stop-color="#000" stop-opacity=".38"/></radialGradient></defs>`;
  s += `<rect width="340" height="284" rx="10" fill="#1E1A16"/><circle cx="${CX}" cy="${CY}" r="${R + 6}" fill="#3A332B"/><g clip-path="url(#${id}c)">`;
  const w = 340 / list.length;
  list.forEach((it, i) => {
    const v = it.m.views[0], d = drawing(it.m, v), md = d.modes.includes('live') ? 'live' : d.modes.includes('natural') ? 'natural' : d.modes[0];
    it.mode = md; it.mag = magText(d, 1);
    const vx = list.length === 1 ? 0 : 85;
    s += `<svg class="il" x="${f1(i * w)}" y="0" width="${f1(w)}" height="284" viewBox="${vx} 0 ${f1(w)} 284" data-stain="${md}" data-gram="${d.gram || ''}"><rect class="fieldbg" x="0" y="0" width="340" height="284"/><g class="${it.state === 'dead' ? 'hurt' : it.state === 'weak' ? 'weak' : ''}">${d.field}</g></svg>`;
  });
  if (list.length > 1) s += `<path d="M170 ${CY - R}V${CY + R}" stroke="#1E1A16" stroke-width="3"/>`;
  s += `<circle cx="${CX}" cy="${CY}" r="${R}" fill="url(#${id}v)"/></g>`;
  list.forEach((it, i) => {
    const cx = list.length === 1 ? CX : i ? 240 : 100, nm = T(shortName(it.m)), st = T(it.state === 'dead' ? 'Killed' : it.state === 'weak' ? 'Some cells damaged' : 'Looks healthy');
    const w1 = Math.max(tw(nm), tw(it.mag) + 2) * 6.4 + 14, w2 = tw(st) * 5.9 + 14;
    s += `<g data-noi18n><rect x="${f1(cx - w1 / 2)}" y="12" width="${f1(w1)}" height="30" rx="8" fill="#1E1A16" opacity=".85"/><text class="mixname" x="${cx}" y="25" text-anchor="middle" font-style="${it.m.sci ? 'italic' : 'normal'}">${esc(nm)}</text><text class="lblm" x="${cx}" y="37" text-anchor="middle">${esc(it.mag)}</text>`;
    s += `<rect class="pill" x="${f1(cx - w2 / 2)}" y="236" width="${f1(w2)}" height="18" rx="6"/><text class="lbl" x="${cx}" y="249" text-anchor="middle">${esc(st)}</text></g>`;
  });
  return `<svg class="il" viewBox="0 0 340 284" role="img" aria-label="${esc('A drop from the jar under the microscope: ' + list.map(it => it.m.name).join(' and '))}" xmlns="http://www.w3.org/2000/svg">${s}</svg>`;
}
function renderMix() {
  const A = mix.a, B = mix.b, key = mix.c;
  $('#mixA').value = A.slug; $('#mixB').value = B ? B.slug : ''; $('#mixC').value = key;
  const ea = addEffect(A, key), eb = B ? addEffect(B, key) : null, pr = B ? pairEffect(A, B) : null;
  const rank = { good: 0, ok: 1, care: 2, bad: 3 };
  const lvls = [pr && pr.lvl, ea && ea.lvl, eb && eb.lvl].filter(Boolean);
  const worst = lvls.length ? lvls.reduce((x, y) => rank[y] > rank[x] ? y : x) : 'ok';
  const head = { good: B ? 'Good partners' : 'Fine', ok: 'Should mix fine', care: 'Use with care: test first', bad: 'Keep them apart' }[worst];
  const what = [A.name, B && B.name, key !== 'none' && ADDS.find(x => x[0] === key)[1].split(' (')[0].toLowerCase()].filter(Boolean);
  const unk = [pr, ea, eb].filter(x => x && x.lvl !== 'ok' && x.lvl !== 'good').every(x => x.unknown) && [pr, ea, eb].some(x => x && x.unknown);
  const sub = worst === 'bad' ? 'Do not use these together.' : worst === 'care' ? (unk ? 'We found no published test of this mix. Do the jar test below before you fill the tank.' : 'Do the jar test below before you fill the tank.') : worst === 'good' ? 'Published trials show they work well together.' : 'Published tests found no harm.';
  $('#mixVerdict').innerHTML = !B && key === 'none' ? `<div class="verdict ok"><b>What else goes in the tank?</b><span>Choose a second microbe or a farm input above to check them together.</span></div>` : `<div class="verdict ${worst}"><b>${head}</b><span>${what.map(w => `<bdi>${sciText(w)}</bdi>`).join(' + ')}${I18N.lang().startsWith('zh') ? '。' : '. '}<bdi>${sciText(sub)}</bdi></span></div>`;
  // the drop
  const items = [{ m: A, state: ea ? ea.state : 'ok' }].concat(B && B !== A ? [{ m: B, state: eb ? eb.state : 'ok' }] : []);
  $('#mixDrop').innerHTML = dropSvg(items);
  const hurt = items.filter(it => it.state !== 'ok');
  // each sentence is its own piece, so it translates whatever the pair and the input
  const nmH = m => m.sci ? `<i>${esc(m.name)}</i>` : esc(T(m.name));
  const sent = [];
  if (hurt.length) hurt.forEach(it => sent.push(`<bdi data-noi18n>${it.state === 'dead' ? fmt(isFungal(it.m) || AMF_RE.test(it.m.name) ? '{0} is killed: spores and threads shrivel and will not grow.' : '{0} is killed: cells stop swimming, shrink and leak.', [nmH(it.m)]) : fmt('Some {0} cells are damaged.', [nmH(it.m)])}</bdi>`));
  else sent.push('<bdi>The cells look as they do in plain water.</bdi>');
  if (items.length > 1) sent.push('<bdi>Each half is shown at its own magnification.</bdi>');
  if (pr && pr.rel !== 'meet' && !hurt.length) sent.push('<bdi>A fight between the two microbes does not show in the jar; it shows on the dish.</bdi>');
  $('#mixDropCap').innerHTML = `<b>A drop from the jar, after 30 minutes.</b> ` + sent.join(' ');
  // the dish
  $('#mixDishFig').hidden = !B || B === A;
  if (B && B !== A) {
    let a = Object.assign(plateLook(A), ea && ea.state === 'dead' ? { state: 'dead' } : {}), b = Object.assign(plateLook(B), eb && eb.state === 'dead' ? { state: 'dead' } : {});
    let names = [shortName(A), shortName(B)], rel = pr.rel, prod = pr.prod;
    if (rel === 'over' && prod === 'b') { [a, b] = [b, a]; names = names.reverse(); prod = 'a'; }
    if (rel === 'zone' && a.kind === 'fungus' && b.kind === 'bact') { [a, b] = [b, a]; names = names.reverse(); prod = prod === 'a' ? 'b' : 'a'; }
    const k = ['mix', A.slug, B.slug, key].join('|');
    const fake = { id: k, name: 'Dish test' }, view = { id: 'dish', label: 'Dish test', draw: V.dual({ a, b, rel, prod, names, magText: 'Dish test, after 3–5 days' }) };
    $('#mixDish').innerHTML = eyepiece(fake, view, 'plate', 1, { aria: `Dish test of ${A.name} and ${B.name}` });
    const dead = [a, b].filter(x => x.state === 'dead').length;
    $('#mixDishCap').innerHTML = '<b>The two microbes on one dish.</b> ' + (dead ? 'A microbe killed in the tank does not grow from the drop.' : rel === 'zone' ? 'A clear gap means one microbe holds the other back.' : rel === 'over' ? 'One fungus grows over the other.' : 'They grow up to each other and share the dish.') + (pr.unknown ? ' No published dish test was found for this pair, so this shows what to look for on yours.' : '') + ((a.state === 'nogrow' || b.state === 'nogrow') ? ' Mycorrhizal fungi only grow on living roots, so check their spores under the microscope instead.' : '');
  }
  // reasons
  let W = '<div class="facts mix-why">';
  if (pr) W += `<div class="fact"><b>${esc(shortName(A))} with ${esc(shortName(B))}</b><span><span>${sciText(pr.why)}</span>${srcHtml(pr.ev)}</span></div>`;
  [[A, ea], [B, eb]].forEach(([m, e]) => { if (m && e && !(m === B && B === A)) W += `<div class="fact"><b>${esc(shortName(m))} with ${esc(ADDS.find(x => x[0] === key)[1].split(' (')[0].toLowerCase())}</b><span><span>${sciText(e.why)}</span>${srcHtml(e.ev)}</span></div>`; });
  const tmax = Math.min(...[A, B].filter(m => m && m.amis.temp).map(m => m.amis.temp.max));
  if (isFinite(tmax)) W += `<div class="fact"><b>Tank water</b><span>Keep the tank below ${tmax} °C and spray it the same day. In the sun a tank can get hot enough to kill microbes.</span></div>`;
  W += '</div>';
  $('#mixWhy').innerHTML = W + `<p class="small-note" style="margin-top:8px">Checked against published trials, extension guides and product labels (December 2026). Results depend on the strain, the product and the rate, so always follow the product label.</p>`;
  const h = `#/mix/${A.slug}/${B ? B.slug : '-'}/${key}`;
  if (state.tab === 'mix' && location.hash !== h) history.replaceState(null, '', h);
}
function initMix() {
  const opt = m => `<option value="${m.slug}">${esc(m.name)}</option>`;
  $('#mixA').innerHTML = MIXABLE.map(opt).join('');
  $('#mixB').innerHTML = '<option value="">Nothing else</option>' + MIXABLE.map(opt).join('');
  $('#mixC').innerHTML = ADDS.map(x => `<option value="${x[0]}">${esc(x[1])}</option>`).join('');
  mix.a = MIXABLE.find(m => m.name === 'Trichoderma harzianum') || MIXABLE[0];
  mix.b = MIXABLE.find(m => m.name === 'Bacillus subtilis') || null;
  $('#mixA').onchange = e => { mix.a = BY_SLUG[e.target.value]; renderMix(); };
  $('#mixB').onchange = e => { mix.b = BY_SLUG[e.target.value] || null; renderMix(); };
  $('#mixC').onchange = e => { mix.c = e.target.value; renderMix(); };
}

/* ---------- About: the 3D microscope runs only while About is open ---------- */
let scopeInst = null;
function scope3d(on) {
  const host = $('#scope3d');
  if (!on || !host || !window.MS3D) { if (scopeInst) { scopeInst.stop(); scopeInst = null; } return; }
  if (scopeInst && scopeInst.el.isConnected) return;
  scopeInst = MS3D.mount(host, MS3D.models.microscope(), { frame: 'box', zoom: 1.3, yaw: -0.6, pitch: -0.3, title: 'Digital light microscope', aria: 'A 3D model of a digital light microscope' });
}
/* ---------- Routing ---------- */
function writeHash() {
  const h = `#/m/${state.m.slug}` + (state.view === '3d' ? '/3d' : state.view !== state.m.views[0].id || (state.mode && state.mode !== drawing(state.m, curView()).modes[0]) ? `/${state.view}` + (state.mode ? `/${state.mode}` : '') : '');
  if (location.hash !== h) history.replaceState(null, '', h);
}
function route() {
  const h = location.hash.replace(/^#\/?/, '');
  const [tab, sl, vw, md] = h.split('/');
  const t = ['ruler', 'quiz', 'about', 'mix'].includes(tab) ? tab : 'scope';
  state.tab = t;
  document.querySelectorAll('nav.tabs a').forEach(a => { if (a.dataset.tab === t) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  document.querySelectorAll('section.view').forEach(s => s.hidden = s.id !== 'v-' + t);
  /* About ends with its own More apps line; don't repeat it in the footer there */
  const fwb = document.querySelector('footer .wb-row'); if (fwb) fwb.hidden = t === 'about';
  if (t === 'scope') {
    const m = BY_SLUG[sl] || state.m;
    if (m !== state.m || !state.view || (vw && vw !== state.view)) {
      state.m = m; state.view = (vw && (m.views.find(v => v.id === vw) || vw === '3d' && model3(m))) ? vw : m.views[0].id; state.mode = md || null; state.zoom = 1; state.temp = null;
      if (!onSide(m, state.side)) setSide(isGood(m) ? 'good' : 'bad');
      renderStage(); markTray();
      const cur = $('#trayList button[aria-current]'); if (cur && sl) revealInTray(cur);
    }
    document.title = T(state.m.name) + ' · MicrobeScope';
  } else {
    document.title = T({ ruler: 'Size ruler', quiz: 'Quiz', about: 'About', mix: 'Tank mix' }[t]) + ' · MicrobeScope';
    if (t === 'mix') { if (BY_SLUG[sl] && typeof BY_SLUG[sl].id === 'number') mix.a = BY_SLUG[sl]; if (vw) mix.b = BY_SLUG[vw] && typeof BY_SLUG[vw].id === 'number' ? BY_SLUG[vw] : null; if (md && ADDS.some(x => x[0] === md)) mix.c = md; renderMix(); }
    if (t === 'ruler' && !$('#ruler').firstChild) renderRuler();
    if (t === 'quiz' && !quiz.cur) nextQuiz();
    if (t === 'about') {
      // a link such as #/about/gram opens About at that section
      const sec = sl && document.getElementById('ab-' + sl);
      if (sec) requestAnimationFrame(() => sec.scrollIntoView({ block: 'start' }));
    }
  }
  scope3d(t === 'about');
  dkPaint();
}

/* ---------- Dock (phones and tablets) ----------
   One bar at the bottom: where you are, previous, next, and a thin progress line.
   Tapping "where" opens a sheet with the sections and, on the microscope, the slide tray.
   Same pattern as the Soil Recovery app, so nothing needs scrolling to the end of the page. */
const SMALL = matchMedia('(max-width:900px)');
const SECS = [...document.querySelectorAll('nav.tabs a')].map(a => ({ tab: a.dataset.tab, name: a.textContent.trim(), href: a.getAttribute('href') }));
let trayHome = null;
function dkPool() { const list = MICROBES.filter(matches); return list.length ? list : MICROBES; }
function placeTray() {
  const tray = $('#tray'); if (!tray) return;
  if (!trayHome) { trayHome = document.createComment('slide tray home'); tray.parentNode.insertBefore(trayHome, tray); }
  if (SMALL.matches) { if (tray.parentNode !== $('#dkTrayHost')) $('#dkTrayHost').appendChild(tray); }
  else if (tray.previousSibling !== trayHome) { trayHome.parentNode.insertBefore(tray, trayHome.nextSibling); dkSheet(false); }
  $('#dock').hidden = !SMALL.matches;
  dkPaint();
}
function dkPaint() {
  const dock = $('#dock'); if (!dock || !state.m) return;
  const scope = state.tab === 'scope', where = $('#dkWhere'), lbl = $('#dkWhereLbl');
  $('#dkSheet').classList.toggle('has-tray', scope);
  $('#dkTrayHost').hidden = !scope;
  $('#dkSecs').innerHTML = SECS.map((x, i) => `<a href="${x.href}"${x.tab === state.tab ? ' aria-current="page"' : ''}><span class="num">${i + 1}</span><span>${esc(x.name)}</span></a>`).join('');
  if (scope) {
    const pool = dkPool(), i = pool.indexOf(state.m), n = pool.length;
    lbl.innerHTML = state.m.sci ? `<i>${esc(state.m.name)}</i>` : esc(T(state.m.name));
    const th = $('#dkThumb'); th.hidden = false;
    if (th.dataset.thumb !== state.m.slug) { th.dataset.thumb = state.m.slug; th.innerHTML = ''; fillThumb(th); }
    $('#dkCount').textContent = i >= 0 ? `${i + 1}/${n}` : '';
    $('#dkProg').style.width = (n > 1 && i >= 0 ? i / (n - 1) * 100 : 0) + '%';
    $('#dkPrev').disabled = $('#dkNext').disabled = false;
    $('#dkPrev').setAttribute('aria-label', 'Previous microbe'); $('#dkNext').setAttribute('aria-label', 'Next microbe');
    $('#dkPrev').title = 'Previous microbe'; $('#dkNext').title = 'Next microbe';
    where.setAttribute('aria-label', i >= 0 ? fmt('Choose a microbe or section. Now showing {0}, {1} of {2}', [T(state.m.name), i + 1, n]) : fmt('Choose a microbe or section. Now showing {0}', [T(state.m.name)]));
    $('#dkSheetT').innerHTML = '<span class="t-long">Choose a microbe</span><span class="t-short">Microbes</span>';
  } else {
    const i = Math.max(0, SECS.findIndex(x => x.tab === state.tab)), n = SECS.length;
    lbl.textContent = `${i + 1}. ${T(SECS[i].name)}`;
    $('#dkThumb').hidden = true; $('#dkCount').textContent = '';
    $('#dkProg').style.width = (i / (n - 1) * 100) + '%';
    $('#dkPrev').disabled = i === 0; $('#dkNext').disabled = i === n - 1;
    $('#dkPrev').setAttribute('aria-label', 'Previous section'); $('#dkNext').setAttribute('aria-label', 'Next section');
    $('#dkPrev').title = 'Previous section'; $('#dkNext').title = 'Next section';
    where.setAttribute('aria-label', fmt('All sections. Now showing section {0} of {1}, {2}', [i + 1, n, T(SECS[i].name)]));
    $('#dkSheetT').innerHTML = '<span class="t-long">All sections</span><span class="t-short">Sections</span>';
  }
}
function dkSheet(open) {
  const sh = $('#dkSheet'); if (!sh) return;
  const was = !sh.hidden; if (open === was) return;
  sh.hidden = $('#dkBack').hidden = !open;
  $('#dkWhere').setAttribute('aria-expanded', String(open));
  document.body.classList.toggle('dk-open', open);
  // the page behind is out of reach while the sheet is open; the dock stays usable
  document.querySelectorAll('header.top, main, footer').forEach(el => { el.inert = open; });
  if (open) {
    if (state.tab === 'scope') { const cur = $('#trayList button[aria-current]'); revealInTray(cur, true); (cur || $('#q')).focus({ preventScroll: true }); }
    else { const a = $('#dkSecs [aria-current="page"]'); if (a) a.focus(); }
  } else if (sh.contains(document.activeElement)) $('#dkWhere').focus({ preventScroll: true });
}
// A short slide so flipping feels like moving a slide under the lens
function dkFlip(kind) {
  const st = $('#stage'); if (!st) return;
  st.classList.remove('flip-next', 'flip-prev'); void st.offsetWidth; st.classList.add('flip-' + kind);
  const th = $('#dkThumb'); th.classList.remove('spin'); void th.offsetWidth; th.classList.add('spin');
  if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) { /* not allowed */ }
}
function dkTip(show) {
  const tip = $('#dkTip'); if (!tip) return;
  if (!show) { tip.hidden = true; clearTimeout(dkTip.t); return; }
  try { if (localStorage.getItem('ms-swipe-tip')) return; localStorage.setItem('ms-swipe-tip', '1'); } catch (e) { return; }
  tip.innerHTML = '<span class="hand" aria-hidden="true">👆</span> <span>Swipe sideways to flip through the microbes</span>';
  tip.hidden = false; dkTip.t = setTimeout(() => { tip.hidden = true; }, 5000);
}
function dkSay(text) { const el = $('#dkSay'); if (el) { el.textContent = ''; setTimeout(() => { el.textContent = text; }, 30); } }

/* ---------- Events ---------- */
function init() {
  renderSideCtl();
  $('#side').onclick = e => { const b = e.target.closest('button'); if (!b) return; setSide(b.dataset.side); if (!onSide(state.m, state.side)) { const f = MICROBES.find(matches); if (f) pick(f); } };
  $('#kinds').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.kind = b.dataset.kind; $('#kinds').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderTray(); };
  $('#pkKind').onchange = e => { state.kind = e.target.value; $('#kinds').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.kind === state.kind)); renderTray(); };
  $('#pkJob').onchange = e => { state.job = e.target.value; $('#jobs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x.dataset.job === state.job)); renderTray(); };
  $('#jobs').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.job = b.dataset.job; $('#jobs').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderTray(); };
  $('#q').oninput = e => { state.q = e.target.value.trim(); renderTray(); };
  $('#trayList').onclick = e => {
    const b = e.target.closest('button[data-slug]'); if (!b) return;
    pick(BY_SLUG[b.dataset.slug], true);
    // on phones the tray sits in the sheet: close it and show the new microbe from the top
    if (SMALL.matches) { dkSheet(false); window.scrollTo(0, 0); }
  };
  $('#views').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.view = b.dataset.view; state.zoom = 1; $('#views').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); renderEyepiece(); writeHash(); };
  $('#stains').onclick = e => { const b = e.target.closest('button'); if (!b) return; state.mode = b.dataset.mode; renderEyepiece(); writeHash(); };
  $('#zoom').oninput = e => { state.zoom = parseFloat(e.target.value); renderEyepiece(); };
  $('#labels').onchange = e => { state.labels = e.target.checked; $('#eyepiece svg').classList.toggle('nolabels', !state.labels); };
  $('#temp').oninput = e => { state.temp = parseInt(e.target.value, 10); renderTemp(true, null); };
  $('#still').onchange = e => { state.still = e.target.checked; $('#eyepiece svg').classList.toggle('still', state.still); };
  const step = dir => { const list = MICROBES.filter(matches); const pool = list.length ? list : MICROBES; let i = pool.indexOf(state.m); i = (i + dir + pool.length) % pool.length; pick(pool[i]); revealInTray($('#trayList button[aria-current]')); };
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
  // Redraw the size ruler when the screen crosses the phone width (e.g. rotating a tablet)
  matchMedia('(max-width:600px)').addEventListener('change', () => { if ($('#ruler').firstChild) renderRuler(); });
  $('#toTray').onclick = e => { e.preventDefault(); if (SMALL.matches) { dkSheet(true); return; } $('#tray').scrollIntoView({ behavior: 'smooth' }); setTimeout(() => $('#q').focus({ preventScroll: true }), 400); };
  // Dock and sheet
  $('#dkWhere').onclick = () => dkSheet($('#dkSheet').hidden);
  $('#dkClose').onclick = () => dkSheet(false);
  $('#dkFind').onclick = () => { $('#dkSheet').scrollTop = 0; $('#q').focus(); };
  $('#dkBack').onclick = () => dkSheet(false);
  $('#dkSecs').onclick = e => { const a = e.target.closest('a'); if (!a) return; dkSheet(false); window.scrollTo(0, 0); };
  const dkGo = dir => {
    dkSheet(false);
    if (state.tab === 'scope') { step(dir); window.scrollTo(0, 0); dkFlip(dir > 0 ? 'next' : 'prev'); dkTip(false); dkSay(state.m.name); return; }
    const i = SECS.findIndex(x => x.tab === state.tab), j = i + dir;
    if (j < 0 || j >= SECS.length) return;
    location.hash = SECS[j].href; window.scrollTo(0, 0); dkSay(SECS[j].name);
  };
  $('#dkPrev').onclick = () => dkGo(-1); $('#dkNext').onclick = () => dkGo(1);
  // Swipe sideways on the microscope page to flip to the next or previous microbe
  let sw = null;
  $('#v-scope').addEventListener('touchstart', e => {
    if (!SMALL.matches || e.touches.length !== 1 || e.target.closest('canvas, input, select, textarea, .seg, .chips, .ruler-wrap')) { sw = null; return; }
    sw = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
  }, { passive: true });
  $('#v-scope').addEventListener('touchend', e => {
    if (!sw) return; const t = e.changedTouches[0], dx = t.clientX - sw.x, dy = t.clientY - sw.y, dt = Date.now() - sw.t; sw = null;
    if (Math.abs(dx) > 70 && Math.abs(dy) < Math.abs(dx) * 0.6 && dt < 700) dkGo(dx < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#dkSheet').hidden) { e.preventDefault(); dkSheet(false); } });
  SMALL.addEventListener('change', placeTray);
  placeTray();
  if (SMALL.matches) setTimeout(() => { if (state.tab === 'scope' && !document.body.classList.contains('dk-open')) dkTip(true); }, 1200);
  // "Top" button once a long page has been scrolled
  const tt = $('#totop'); tt.onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  addEventListener('scroll', () => { tt.hidden = scrollY < 700; }, { passive: true });
  initMix();
  $('#count').textContent = MICROBES.length;
  renderTray();
  if (!location.hash) state.view = state.m.views[0].id, renderStage();
  window.addEventListener('hashchange', route);
  route();
  if (!state.view) { state.view = state.m.views[0].id; renderStage(); }
}
I18N.onChange(() => {
  // redraw everything the app translated itself (drawings, their descriptions, name tags, the bottom bar)
  if (state.view) renderStage();
  renderTray();
  const th = $('#dkThumb'); if (th) th.dataset.thumb = '';
  dkPaint();
  if ($('#ruler').firstChild) renderRuler();
  if (mix.a) renderMix();
  if (quiz.cur) { const v = quiz.cur.views[0], d = drawing(quiz.cur, v); $('#quizArt').innerHTML = quiz.done ? eyepiece(quiz.cur, v, d.modes[0], 1) : eyepiece(quiz.cur, v, d.modes[0], 1, { cls: 'nolabels', aria: 'A microbe under the microscope. Which one is it?' }); }
  document.title = state.tab === 'scope' ? T(state.m.name) + ' · MicrobeScope' : T({ ruler: 'Size ruler', quiz: 'Quiz', about: 'About', mix: 'Tank mix' }[state.tab]) + ' · MicrobeScope';
});
init();
I18N.init();
window.MS_debug = { STRINGS: () => [SHARE_MSG, PSB_CAUTION, ...Object.values(THEME_LABEL), ...Object.values(THEME_LABEL).map(x => x.split('.')[0]), ...Object.values(FN), ...Object.values(OXY), ...Object.values(GROUP_LABEL), ...KINDS.map(x => x[1]), ...Object.values(JOBS).flat().map(x => x[1]), ...Object.values(MODES || {}), ...Object.values(EVLEVEL).map(x => x[0]), ...ADDS.map(x => x[1]), 'Link copied', "Couldn't copy automatically. The link is selected; copy it from there."], MICROBES, eyepiece, drawing, pairEffect, addEffect, evidFor, evidAdd, MIXABLE };
})();
