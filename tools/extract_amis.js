#!/usr/bin/env node
/* Rebuild data/amis.js from the AMIS app.
   Usage: node tools/extract_amis.js path/to/AMIS/index.html
   Reads the `const MICROBES = [ ... ];` block and keeps the fields MicrobeScope shows. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(process.argv[2] || '../AMIS/index.html', 'utf8');
const start = src.indexOf('const MICROBES = [');
if (start < 0) throw new Error('MICROBES block not found');
const end = src.indexOf('\n];', start);
const block = src.slice(start, end + 3).replace('const MICROBES =', 'M =');
const ctx = {}; vm.runInNewContext(block, ctx);
const keep = ['id', 'name', 'latin', 'type', 'genus', 'functions', 'benefits', 'application', 'temp', 'ph', 'oxygen', 'source', 'repro_speed', 'safety_warning', 'documentedCrops', 'lifestyle', 'paddy_niche', 'avoid_with', 'pesticide_compat'];
const out = ctx.M.map(m => {
  const o = {};
  keep.forEach(k => { if (m[k] !== undefined) o[k] = m[k]; });
  if (m.taxonomy) o.taxonomy = { kingdom: m.taxonomy.kingdom, phylum: m.taxonomy.phylum, class: m.taxonomy.class, order: m.taxonomy.order, family: m.taxonomy.family };
  o.strains = (m.strains || []).filter(s => s.product && s.product !== '—').slice(0, 4).map(s => ({ id: s.id, product: s.product, company: s.company }));
  return o;
});
// Pairs of microbes (and microbe + farm input) that work well together or should be kept apart.
const ss = src.indexOf('const SYNERGIES = [');
if (ss < 0) throw new Error('SYNERGIES block not found');
const se = src.indexOf('\n];', ss);
const sctx = {}; vm.runInNewContext(src.slice(ss, se + 3).replace('const SYNERGIES =', 'S ='), sctx);
const syn = sctx.S.map(x => ({ rating: x.rating, a: x.a, b: x.b, mechanism: x.mechanism, use: x.use }));
const file = path.join(__dirname, '..', 'data', 'amis.js');
fs.writeFileSync(file, '/* Microbe facts from AMIS (github.com/stanleywoosweeleong/AMIS), trimmed to what MicrobeScope shows.\n   Regenerate with tools/extract_amis.js. */\nwindow.AMIS=' + JSON.stringify(out) + ';\nwindow.AMIS_SYN=' + JSON.stringify(syn) + ';\n');
console.log('Wrote', out.length, 'microbes and', syn.length, 'pairs to', file);
