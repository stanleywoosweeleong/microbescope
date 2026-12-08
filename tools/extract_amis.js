#!/usr/bin/env node
/* Rebuild data/amis.js from the AMIS app.
   Usage: node tools/extract_amis.js path/to/AMIS/index.html
   Reads the `const MICROBES = [ ... ];` block and keeps only each microbe's id and name. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const src = fs.readFileSync(process.argv[2] || '../AMIS/index.html', 'utf8');
const start = src.indexOf('const MICROBES = [');
if (start < 0) throw new Error('MICROBES block not found');
const end = src.indexOf('\n];', start);
const block = src.slice(start, end + 3).replace('const MICROBES =', 'M =');
const ctx = {}; vm.runInNewContext(block, ctx);
// MicrobeScope takes only the microbe names from AMIS. All facts come from data/facts.js (researched, with sources).
const out = ctx.M.map(m => ({ id: m.id, name: m.name, genus: m.name.replace(/^Consortium:\s*/, '').split(' ')[0] }));
const file = path.join(__dirname, '..', 'data', 'amis.js');
fs.writeFileSync(file, '/* Microbe names from AMIS (github.com/stanleywoosweeleong/AMIS). Only id and name are used;\n   the facts are in data/facts.js. Regenerate with tools/extract_amis.js. */\nwindow.AMIS=' + JSON.stringify(out) + ';\n');
console.log('Wrote', out.length, 'microbe names to', file);
