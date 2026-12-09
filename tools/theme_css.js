#!/usr/bin/env node
/* One-off conversion, kept for reference: turn every "@media (prefers-color-scheme:dark){...}" block in css/app.css
   into a version that obeys the theme button. Auto (no data-theme) follows the phone; data-theme="light" or "dark" overrides it. */
const fs = require('fs'), file = require('path').join(__dirname, '..', 'css', 'app.css');
let css = fs.readFileSync(file, 'utf8');
const HEAD = '@media (prefers-color-scheme:dark){';
if (css.includes('data-theme')) { console.log('already converted'); process.exit(0); }
const pre = (body, p) => body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{}]+)\{([^{}]*)\}/g, (m, sel, decl) =>
  sel.split(',').map(s => s.trim()).map(s => s.startsWith(':root') ? p + s.slice(5) : p + ' ' + s).join(',') + '{' + decl.trim() + '}');
let out = '', i = 0, n = 0;
for (;;) {
  const at = css.indexOf(HEAD, i); if (at < 0) { out += css.slice(i); break; }
  let d = 1, j = at + HEAD.length; while (d) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; }
  const body = css.slice(at + HEAD.length, j - 1);
  if (/@media/.test(body)) throw new Error('nested media inside a dark block');
  out += css.slice(i, at) + HEAD + pre(body, ':root:not([data-theme="light"])') + '}\n' + pre(body, ':root[data-theme="dark"]');
  i = j; n++;
}
fs.writeFileSync(file, out); console.log('converted', n, 'dark blocks');
