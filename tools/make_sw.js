#!/usr/bin/env node
/* Writes sw.js with a version hash of every app file, so any change reaches
   installed copies. Run after editing: node tools/make_sw.js */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..');
const extra = ['tools/sw.template.js', ...(fs.existsSync(path.join(root, 'data/i18n')) ? fs.readdirSync(path.join(root, 'data/i18n')).filter(f => f.endsWith('.js')).sort().map(f => 'data/i18n/' + f) : [])];
const files = ['index.html', 'manifest.webmanifest', 'css/app.css', 'data/amis.js', 'data/compat.js', 'data/facts.js', 'data/fieldwise.js', 'js/art.js', 'js/art2.js', 'js/art3.js', 'js/art4.js', 'js/specimens.js', 'js/attack.js', 'js/extras.js', 'js/pathogens.js', 'js/model3d.js', 'js/live.js', 'js/i18n.js', 'js/app.js', 'js/pwa.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png', 'icons/favicon-32.png'];
const h = crypto.createHash('sha256');
[...files, ...extra].forEach(f => h.update(fs.readFileSync(path.join(root, f))));
const v = h.digest('hex').slice(0, 12);
const tpl = fs.readFileSync(path.join(__dirname, 'sw.template.js'), 'utf8');
fs.writeFileSync(path.join(root, 'sw.js'), tpl.replace('__VERSION__', v).replace('__PRECACHE__', JSON.stringify(files.map(f => './' + f))));
console.log('sw.js version', v);
