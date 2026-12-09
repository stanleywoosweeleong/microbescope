#!/usr/bin/env node
/* Make every "@media (prefers-color-scheme:dark){...}" block in css/app.css obey the theme button.
   Auto (no data-theme on <html>) follows the phone; data-theme="light" or "dark" overrides it.
   Run it after adding a plain dark block; blocks already converted are left alone, so it is safe to rerun.

   A converted block looks like this:
     @media (prefers-color-scheme:dark){:where(:root:not([data-theme="light"])) .x{...}}
     :where(:root[data-theme="dark"]) .x{...}
   :where() adds no specificity, so each dark rule keeps the strength the plain rule had and still loses to
   more specific rules such as .ruler .bar.on. A rule on :root itself (the colour variables) keeps
   :root:not(...) / :root[data-theme=...] instead, so it beats the plain :root rule. */
const fs = require('fs'), file = require('path').join(__dirname, '..', 'css', 'app.css');
const css = fs.readFileSync(file, 'utf8');
const HEAD = '@media (prefers-color-scheme:dark){';
const AUTO = ':root:not([data-theme="light"])', DARK = ':root[data-theme="dark"]';

// split a selector list on commas that are not inside (...) or [...]
function splitTop(sel) {
  const out = []; let depth = 0, cur = '';
  for (const ch of sel) {
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    if (ch === ',' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur); return out.map(s => s.trim()).filter(Boolean);
}
const scope = (s, root) => s.startsWith(':root') ? root + s.slice(5) : ':where(' + root + ') ' + s;
const convert = (body, root) => body.replace(/\/\*[\s\S]*?\*\//g, '').replace(/([^{}]+)\{([^{}]*)\}/g,
  (m, sel, decl) => splitTop(sel).map(s => scope(s, root)).join(',') + '{' + decl.trim() + '}');

let out = '', i = 0, n = 0, kept = 0;
for (;;) {
  const at = css.indexOf(HEAD, i); if (at < 0) { out += css.slice(i); break; }
  let d = 1, j = at + HEAD.length; while (d) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; }
  const body = css.slice(at + HEAD.length, j - 1);
  if (body.includes('data-theme')) { out += css.slice(i, j); i = j; kept++; continue; } // already converted
  if (/@media/.test(body)) throw new Error('nested media inside a dark block');
  out += css.slice(i, at) + HEAD + convert(body, AUTO) + '}\n' + convert(body, DARK);
  i = j; n++;
}
if (n) fs.writeFileSync(file, out);
console.log('converted', n, 'dark blocks; already done:', kept);
