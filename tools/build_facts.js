#!/usr/bin/env node
/* Build data/facts.js from researched fact records (JSON arrays, one object per AMIS microbe).
   Usage: node tools/build_facts.js facts_A.json facts_B.json ...
   Only the microbe NAMES come from AMIS; every fact here was researched from the web, with sources. */
const fs = require('fs'), path = require('path');
const out = {};
// Links found dead when checked (server errors or 404), and unofficial mirrors replaced by the official page.
const DEAD = [/biosolutions\.novozymes\.com/, /hello-nature\.com/];
const SWAP = [[/^https:\/\/eco-compliance-alexandrina\.atlassian\.net\/.*TRBA-460.*$/, 'https://www.baua.de/DE/Angebote/Regelwerk/TRBA/TRBA-460.html']];
const fix = u => { u = String(u).trim(); for (const [rx, to] of SWAP) if (rx.test(u)) return to; return u; };
const okUrl = s => s && /^https?:\/\//.test(s.url) && !DEAD.some(rx => rx.test(s.url));
const srcs = a => { const seen = new Set(); return (a || []).filter(okUrl).map(s => ({ title: String(s.title || s.url).trim(), url: fix(s.url) })).filter(s => !seen.has(s.url) && seen.add(s.url)); };
for (const f of process.argv.slice(2)) {
  for (const r of JSON.parse(fs.readFileSync(f, 'utf8'))) {
    if (typeof r.amis_id !== 'number') { console.error('skip, no amis_id:', f, r.amis_name); continue; }
    const g = r.growth || {};
    out[r.amis_id] = {
      name: r.accepted_name || r.amis_name, amisName: r.amis_name, synonyms: r.synonyms || [], nameNote: r.name_note || '',
      taxonomy: r.taxonomy || null, group: r.group || '',
      cell: r.cell ? Object.assign({}, r.cell, { sources: srcs(r.cell.sources) }) : null,
      oxygen: r.oxygen || '', habitat: r.habitat || '',
      growth: { temp: g.temp || null, ph: g.ph || null, note: g.note || '', sources: srcs(g.sources) },
      roles: (r.farm_roles || []).filter(x => x && x.text).map(x => ({ role: x.role || '', evidence: x.evidence || '', text: x.text, sources: srcs(x.sources) })),
      applied: r.how_applied && r.how_applied.text ? { text: r.how_applied.text, sources: srcs(r.how_applied.sources) } : null,
      crops: r.crops && r.crops.list && r.crops.list.length ? { list: r.crops.list, sources: srcs(r.crops.sources) } : null,
      products: (r.products || []).filter(p => p && p.product).map(p => ({ product: p.product, strain: p.strain || '', company: p.company || '', note: p.note || '', source: p.source && okUrl(p.source) ? srcs([p.source])[0] : null })),
      safety: r.safety ? Object.assign({}, r.safety, { sources: srcs(r.safety.sources) }) : null
    };
  }
}
const file = path.join(__dirname, '..', 'data', 'facts.js');
fs.writeFileSync(file, '/* Facts for the 83 farm microbes named in AMIS, researched from published sources (papers, culture collections,\n   biosafety lists, regulators, product labels). Built by tools/build_facts.js. Keyed by AMIS id. */\nwindow.MS_FACTS=' + JSON.stringify(out) + ';\n');
console.log('Wrote', Object.keys(out).length, 'microbes to', file);
