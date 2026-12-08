// Pulls the pathogen list and short English facts out of the Fieldwise crop-health
// library (github.com/stanleywoosweeleong/agripathogenlibrary) into data/fieldwise.js.
// Usage: node tools/extract_fieldwise.js ../agripathogenlibrary
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = process.argv[2] || '../agripathogenlibrary';
const files = ['data.js', 'tropical.js', 'malaysia.js', 'sickness.js', 'pathogens.js', 'enrich.js', 'oncrop.js', 'chem.js'];
const stub = 'var window=this,self=this,navigator={language:"en"},location={hash:"",search:""},localStorage={getItem(){return null},setItem(){}},document={documentElement:{},querySelector(){return null},querySelectorAll(){return[]},addEventListener(){},getElementById(){return null}};';
const src = stub + files.map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n;\n') + '\n;this.__DB = DB; this.__CROPS = CROPS;';
const ctx = {}; vm.createContext(ctx); vm.runInContext(src, ctx);
const en = x => (x && x.en) || undefined;
const firstSentence = t => t ? t.split(/(?<=\.)\s/)[0] : undefined;
const out = ctx.__DB.map(e => ({
  id: e.id, sci: e.sci, group: e.group, disease: e.name.en,
  crops: (e.crops || []).map(c => en(ctx.__CROPS[c]) || c),
  sign: en(e.sign) || firstSentence(en(e.recognise)),
  spread: en(e.spread), prevent: en(e.prevent)
}));
fs.writeFileSync(path.join(__dirname, '..', 'data', 'fieldwise.js'), '/* Crop pathogens and short facts from the Fieldwise crop-health library. Regenerate with tools/extract_fieldwise.js. */\nwindow.FIELDWISE = ' + JSON.stringify(out) + ';\n');
console.log(out.length, 'pathogens');
