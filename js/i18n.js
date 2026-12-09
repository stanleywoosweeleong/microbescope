/* MicrobeScope translations: English, 简体中文, 繁體中文 and Bahasa Melayu.
   The app writes English. A watcher swaps each piece of text for its translation as it appears
   (same approach as the Soil Recovery app). Dictionaries are keyed by the English text with every
   number and every scientific name replaced by {0}, {1}, ... so one entry covers all microbes.
   Each language's dictionary (data/i18n/<lang>.js) loads only when that language is chosen.
   Drawings whose boxes are sized to their words (microscope labels, tank-mix name tags, ruler tip)
   are translated by the app before drawing, with T(), and marked data-noi18n. */
(function () {
'use strict';
const LANGS = ['en', 'zh-Hans', 'zh-Hant', 'ms'];
const STORE = 'ms-lang';
const D = window.MS_I18N = window.MS_I18N || {};
const VER = {"ms": "997c7fb063", "zh-Hans": "fac8ae9b8d", "zh-Hant": "d904e0bee1"}; /*I18N_VER*/
const SHORT = { en: 'EN', 'zh-Hans': '简', 'zh-Hant': '繁', ms: 'BM' };
const ARIA = { en: 'Language: English', 'zh-Hans': '语言：简体中文', 'zh-Hant': '語言：繁體中文', ms: 'Bahasa: Bahasa Melayu' };
const INLINE = new Set(['B', 'I', 'EM', 'STRONG', 'SPAN', 'SMALL', 'BR', 'SUB', 'SUP', 'CODE', 'U', 'MARK', 'ABBR', 'Q']);
const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'INPUT', 'TEXTAREA', 'TITLE', 'CANVAS']);
const SVGNS = 'http://www.w3.org/2000/svg';
const ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'data-tip'];
const NUM = '\\d+(?:[.,]\\d+)*';
let LANG = 'en', RX = new RegExp(NUM, 'g');
const subs = [];

const hasLetters = s => /[A-Za-zÀ-ɏ]/.test(String(s).replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, ''));
const zh = () => LANG.startsWith('zh');
/* Scientific names (from the app's list) count as placeholders, like numbers. */
function setNames(list) { RX = new RegExp('\\b(?:' + list.slice().sort((a, b) => b.length - a.length).join('|') + ')(?![a-z])|' + NUM, 'g'); }
function key(html) {
  const vals = []; let i = 0;
  const k = String(html).replace(/\s+/g, ' ').trim().split(/(<[^>]+>)/).map(p => p[0] === '<' ? p : p.replace(RX, m => { vals.push(m); return '{' + (i++) + '}'; })).join('');
  return { key: k, vals };
}
/* Dictionaries are keyed by a short hash of the English key, not the key itself: half the download.
   cyrb53 over UTF-16 code units, in base 36; tools/build_i18n.py computes the same hash. */
function H(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507); h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507); h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
const has = (d, k) => d != null && H(k) in d;
const look = (d, k) => d == null ? undefined : d[H(k)];
const fill = (t, vals) => t.replace(/\{(\d+)\}/g, (m, k) => vals[+k] !== undefined ? vals[+k] : m);
/* Translate one string (plain text or inline HTML). Unknown text comes back unchanged. */
function tr(s) {
  if (LANG === 'en' || s == null || s === '') return s;
  const d = D[LANG]; if (!d) return s;
  const { key: k, vals } = key(s); const t = look(d, k);
  return t == null ? s : fill(t, vals);
}
const SEEN = new Set();
const MISS = new Set();
const T = s => {
  if (!s || !hasLetters(s)) return s;
  const k = key(s).key; if (!hasLetters(k.replace(/<[^>]+>/g, ''))) return s;
  if (LANG === 'en') { SEEN.add(k); return s; }
  const t = tr(s); if (t === s && D[LANG] && !has(D[LANG], k)) MISS.add(k);
  return t;
};
/* Width of a string in "average Latin letters": a Chinese character is about 1.8 of them. */
const CJK = /[⺀-鿿豈-﫿＀-￯　-〿]/;
function width(s) { let w = 0; for (const c of String(s)) w += CJK.test(c) ? 1.8 : 1; return w; }
/* Break a label into lines of at most n units. Chinese can break between any two characters. */
function wrap(t, n) {
  const toks = String(t).match(/[⺀-鿿豈-﫿][　-〿＀-￯]*|[^\s⺀-鿿豈-﫿]+\s*|\s+/g) || [];
  const lines = []; let cur = '';
  toks.forEach(x => { const nx = cur + x; if (width(nx.trim()) > n && cur.trim()) { lines.push(cur.trim()); cur = x.trimStart(); } else cur = nx; });
  if (cur.trim()) lines.push(cur.trim());
  return lines;
}

/* ---------- walking the page ---------- */
function inlineOnly(el) { for (const n of el.childNodes) if (n.nodeType === 1 && (!INLINE.has(n.tagName) || !inlineOnly(n))) return false; return true; }
function splitCase(el) { if (el.children.length < 2) return false; for (const n of el.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) return false; return true; }
const ORIG = new WeakMap(), AORIG = new WeakMap();
function walk(el, out) {
  if (el.nodeType === 3) { if (ORIG.has(el) || hasLetters(el.nodeValue)) out.push({ t: 'text', n: el }); return; }
  if (el.nodeType !== 1) return;
  if (SKIP.has(el.tagName) || el.hasAttribute('data-noi18n')) return;
  if (el.namespaceURI === SVGNS) {
    if ((el.tagName === 'text' || el.tagName === 'tspan' || el.tagName === 'title') && !el.children.length) { if (ORIG.has(el) || hasLetters(el.textContent)) out.push({ t: 'svg', n: el }); return; }
    for (const c of el.childNodes) walk(c, out); return;
  }
  if (el.childNodes.length && (el.hasAttribute('data-i18n-unit') || inlineOnly(el) && !splitCase(el))) { if (ORIG.has(el) || hasLetters(el.innerHTML)) out.push({ t: 'html', n: el }); return; }
  for (const c of [...el.childNodes]) walk(c, out);
}
const getv = u => u.t === 'html' ? u.n.innerHTML : u.t === 'text' ? u.n.nodeValue : u.n.textContent;
function setv(u, v) { if (u.t === 'html') u.n.innerHTML = v; else if (u.t === 'text') u.n.nodeValue = v; else u.n.textContent = v; }
const ZPUNCT_START = /^[　-〿！-／：-？]/, ZPUNCT_END = /[　-〿！-／：-？]$/;
function translateAll(root) {
  root = root || document.body;
  const units = []; walk(root, units);
  for (const u of units) {
    const cur = getv(u); let rec = ORIG.get(u.n);
    if (!rec || cur !== rec.out) { rec = { src: cur, out: cur }; ORIG.set(u.n, rec); }
    let res = rec.src;
    if (LANG !== 'en') {
      const src = rec.src, s = src.trim(), t = tr(s);
      if (t !== s) {
        const lead = src.slice(0, src.length - src.trimStart().length), trail = src.slice(src.trimEnd().length);
        res = (zh() && ZPUNCT_START.test(t) ? '' : lead) + t + (zh() && ZPUNCT_END.test(t) ? '' : trail);
      }
    }
    if (res !== cur) setv(u, res);
    rec.out = getv(u);
  }
  const sel = ATTRS.map(a => '[' + a + ']').join(',');
  const els = root.nodeType === 1 ? [...(root.matches(sel) ? [root] : []), ...root.querySelectorAll(sel)] : [];
  els.forEach(el => {
    if (el.closest('[data-noi18n]')) return;
    let m = AORIG.get(el); if (!m) { m = {}; AORIG.set(el, m); }
    ATTRS.forEach(a => {
      if (!el.hasAttribute(a)) return;
      const cur = el.getAttribute(a); let r = m[a];
      if (!r || cur !== r.out) { r = { src: cur, out: cur }; m[a] = r; }
      const res = LANG === 'en' ? r.src : tr(r.src);
      if (res !== cur) el.setAttribute(a, res);
      r.out = res;
    });
  });
  MO.takeRecords();
}
function unitRoot(n) {
  let el = n.nodeType === 1 ? n : n.parentElement; if (!el) return null;
  while (el.parentElement && el.parentElement !== document.body && el.namespaceURI !== SVGNS && inlineOnly(el.parentElement) && !splitCase(el.parentElement)) el = el.parentElement;
  return el;
}
const MO = new MutationObserver(recs => {
  if (LANG === 'en') return;
  const roots = [];
  for (const r of recs) {
    const el = unitRoot(r.target);
    if (!el || !el.isConnected || el.closest('[data-noi18n]')) continue;
    if (roots.some(x => x.contains(el))) continue;
    for (let i = roots.length - 1; i >= 0; i--) if (el.contains(roots[i])) roots.splice(i, 1);
    roots.push(el);
  }
  roots.forEach(r => translateAll(r));
});

/* ---------- choosing a language ---------- */
function load(l) {
  if (l === 'en' || D[l]) return Promise.resolve();
  return new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'data/i18n/' + l + '.js' + (VER[l] ? '?v=' + VER[l] : '');
    s.onload = () => D[l] ? ok() : no(new Error('empty')); s.onerror = no;
    document.head.appendChild(s);
  });
}
function cacheLang(l) {
  // ask the service worker to keep this dictionary for offline use (it is not in the first download)
  const sw = navigator.serviceWorker, c = sw && sw.controller;
  if (c && l !== 'en') c.postMessage({ type: 'cacheLang', url: new URL('data/i18n/' + l + '.js' + (VER[l] ? '?v=' + VER[l] : ''), location.href).href });
}
/* A worker that takes over later (first visit, or an app update) has its own cache: ask it again. */
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('controllerchange', () => cacheLang(LANG));
function paintControls() {
  document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  document.querySelectorAll('.lang-cur').forEach(c => { c.textContent = SHORT[LANG]; });
  document.querySelectorAll('.langbtn').forEach(btn => { btn.setAttribute('aria-label', ARIA[LANG]); btn.title = ARIA[LANG]; });
}
let pending = 0;
function setLang(l, save) {
  if (!LANGS.includes(l)) l = 'en';
  const ticket = ++pending;
  document.documentElement.classList.add('lang-loading');
  return load(l).then(() => {
    if (ticket !== pending) return;
    // saved only now: a language that failed to load (offline, never downloaded) must not replace one that works
    if (save !== false) try { localStorage.setItem(STORE, l); } catch (e) { /* private mode */ }
    LANG = l; document.documentElement.lang = l === 'en' ? 'en' : l;
    translateAll(document.body);
    paintControls();
    subs.forEach(f => { try { f(l); } catch (e) { console.error(e); } });
    cacheLang(l);
  }, () => {
    if (ticket !== pending) return;
    paintControls();
    const say = document.getElementById('dkSay'); if (say) say.textContent = tr('This language could not be loaded. Connect to the internet once and try again.');
    alert('This language could not be loaded. Connect to the internet once and try again.\n语言包无法下载。请连接网络后再试。\nBahasa ini tidak dapat dimuatkan. Sambung ke internet dan cuba lagi.');
  }).finally(() => { if (ticket === pending) document.documentElement.classList.remove('lang-loading'); });
}
/* a language button and its menu live together in a .langbox (the header has one, the phone "Go to" sheet another) */
function menu(box, open, refocus) {
  const btn = box && box.querySelector('.langbtn'), m = box && box.querySelector('.langmenu'); if (!btn || !m) return;
  if (open === !m.hidden) return;
  m.hidden = !open; btn.setAttribute('aria-expanded', String(open));
  if (open) (m.querySelector('[aria-pressed="true"]') || m.querySelector('button')).focus(); else if (refocus) btn.focus();
}
function pickDialog(suggested) {
  const pk = document.getElementById('langPick'); if (!pk) return;
  const app = [...document.body.children].filter(el => el !== pk && el.tagName !== 'SCRIPT');
  const was = app.map(el => el.inert);
  pk.querySelectorAll('button[data-pick]').forEach(b => b.classList.toggle('suggest', b.dataset.pick === suggested));
  app.forEach(el => { el.inert = true; });
  pk.hidden = false;
  setTimeout(() => { const b = pk.querySelector('button.suggest') || pk.querySelector('button[data-pick]'); try { b.focus({ preventScroll: true }); } catch (e) { /* old browser */ } }, 50);
  pk.addEventListener('click', e => {
    const b = e.target.closest('button[data-pick]'); if (!b) return;
    const l = b.dataset.pick;
    try { localStorage.setItem(STORE, l); } catch (e) { /* private mode */ } // a choice made, even if the download fails now
    setLang(l, false);
    app.forEach((el, i) => { el.inert = was[i]; });
    pk.hidden = true;
    // put keyboard and screen-reader focus back in the page, at its main heading
    const h = document.querySelector('main h1, main h2, #name'); if (h) { if (!h.hasAttribute('tabindex')) h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) { /* old browser */ } }
  });
}
function init() {
  document.addEventListener('click', e => {
    const b = e.target.closest('button[data-lang]');
    if (b) { setLang(b.dataset.lang); if (b.closest('.langmenu')) menu(b.closest('.langbox'), false, true); return; }
    const lb = e.target.closest('.langbtn');
    if (lb) { const box = lb.closest('.langbox'); menu(box, box.querySelector('.langmenu').hidden); }
    document.querySelectorAll('.langmenu:not([hidden])').forEach(m => { if (!m.closest('.langbox').contains(e.target)) menu(m.closest('.langbox'), false); });
  });
  document.addEventListener('keydown', e => {
    const m = document.querySelector('.langmenu:not([hidden])');
    if (e.key === 'Escape' && m) { e.stopPropagation(); menu(m.closest('.langbox'), false, true); }
  }, true);
  MO.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  let l = null, storage = true;
  try { l = localStorage.getItem(STORE); localStorage.setItem('ms-probe', '1'); localStorage.removeItem('ms-probe'); } catch (e) { storage = false; }
  const first = storage && !l;
  if (!LANGS.includes(l)) {
    const n = (navigator.language || '').toLowerCase();
    l = /^zh-(tw|hk|mo|hant)/.test(n) ? 'zh-Hant' : n.startsWith('zh') ? 'zh-Hans' : /^(ms|id)\b/.test(n) ? 'ms' : 'en';
  }
  if (first) { pickDialog(l); if (l !== 'en') load(l).catch(() => {}); }
  else if (l !== 'en') setLang(l, false);
  paintControls();
}
/* For the build: every translatable string on the page right now (English mode). */
function keys(root) {
  const out = new Set(), units = []; walk(root || document.body, units);
  units.forEach(u => { const r = ORIG.get(u.n); const s = (r ? r.src : getv(u)).trim(); if (!hasLetters(s)) return; const k = key(s).key; if (hasLetters(k.replace(/<[^>]+>/g, ''))) out.add(k); });
  const sel = ATTRS.map(a => '[' + a + ']').join(',');
  (root || document.body).querySelectorAll(sel).forEach(el => {
    if (el.closest('[data-noi18n]')) return;
    ATTRS.forEach(a => { if (!el.hasAttribute(a)) return; const m = AORIG.get(el); const v = m && m[a] ? m[a].src : el.getAttribute(a); if (hasLetters(v)) { const k = key(v).key; if (hasLetters(k)) out.add(k); } });
  });
  SEEN.forEach(k => out.add(k));
  return [...out];
}
/* A sentence with slots: the template itself is the dictionary key, e.g. fmt('Section {0} of {1}', [2, 5]). */
function fmt(tpl, vals) {
  if (LANG === 'en') SEEN.add(tpl);
  const d = D[LANG]; let t = look(d, tpl);
  if (t == null) { t = tpl; if (LANG !== 'en' && d) MISS.add(tpl); }
  return t.replace(/\{(\d+)\}/g, (m, k) => vals[+k] !== undefined ? vals[+k] : m);
}
const name = sci => (D[LANG] && D[LANG].__names && D[LANG].__names[sci]) || '';
/* For the build: text pieces cut off from the rest of their sentence (a parent mixing text, names and links). */
function frags(root) { const units = []; walk(root || document.body, units); return units.filter(u => u.t === 'text' && [...u.n.parentNode.childNodes].some(c => c.nodeType === 1 && INLINE.has(c.tagName) && c.tagName !== 'BR')).map(u => u.n.parentNode.outerHTML.slice(0, 300)); }
/* For tests: keys on the page that the current language's dictionary does not have. */
function missing(root) { const d = D[LANG] || {}; return keys(root).filter(k => !has(d, k)); }
window.MSI18N = { fmt, misses: () => [...MISS], missing, frags, T, tr, name, key, width, wrap, setNames, setLang, init, keys, translate: translateAll, lang: () => LANG, onChange: f => subs.push(f), LANGS };
})();
