// Merge researched compatibility evidence (JSON arrays) into data/compat.js.
// Usage: node tools/build_compat.js out1.json out2.json ...
const fs = require('fs');
const RATINGS = ['good', 'ok', 'care', 'bad', 'unknown'];
const all = [];
for (const f of process.argv.slice(2)) {
  for (const e of JSON.parse(fs.readFileSync(f, 'utf8'))) {
    if (!e.a || !e.b || !RATINGS.includes(e.rating) || !e.why) { console.error('skip (bad fields):', f, JSON.stringify(e).slice(0, 120)); continue; }
    const sources = (e.sources || []).filter(s => s && /^https?:\/\//.test(s.url)).map(s => ({ title: String(s.title || s.url).trim(), url: s.url.trim() }));
    if (e.rating !== 'unknown' && !sources.length) { console.error('skip (no source):', e.a, '+', e.b); continue; }
    all.push(Object.assign({ a: e.a.trim(), b: e.b.trim(), rating: e.rating, why: e.why.trim(), note: (e.note || '').trim(), sources }, e.state ? { state: e.state } : {}));
  }
}
// Same pair from two researchers: keep the more cautious verdict, pool the sources.
const RANK = { unknown: -1, good: 0, ok: 1, care: 2, bad: 3 };
const norm = x => x.toLowerCase().replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
const byKey = new Map();
for (const e of all) {
  const k = [norm(e.a), norm(e.b)].sort().join('|'), o = byKey.get(k);
  if (!o) { byKey.set(k, e); continue; }
  const keep = RANK[e.rating] > RANK[o.rating] ? e : o, other = keep === e ? o : e;
  const urls = new Set(keep.sources.map(s => s.url));
  keep.sources = keep.sources.concat(other.sources.filter(s => !urls.has(s.url))).slice(0, 4);
  if (other.note && keep.note.length < 400) keep.note += (keep.note ? ' Also: ' : '') + other.note;
  console.log('merged', e.a, '+', e.b, '->', keep.rating, `(${o.rating} vs ${e.rating})`);
  byKey.set(k, keep);
}
all.length = 0; all.push(...byKey.values());
const out = '/* Tank-mix compatibility evidence, researched from published trials, extension guides and product labels.\n   Built by tools/build_compat.js. Ratings: good, ok, care, bad, unknown. */\nwindow.MS_COMPAT = ' + JSON.stringify(all, null, 0).replace(/\},\{/g, '},\n{') + ';\n';
fs.writeFileSync(__dirname + '/../data/compat.js', out);
console.log('entries', all.length);
