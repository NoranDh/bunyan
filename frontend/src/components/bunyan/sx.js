// sx(): turns a computed style string from the page logic into React props.
// Inline values stay exact; colours that switch in dark mode also get their
// "bn-…" marker class (rules in styles/bunyan.css).

function hex2(n) { return Math.round(n).toString(16).padStart(2, '0'); }
function canonColor(c) {
  c = c.toLowerCase();
  let m = c.match(/^#([0-9a-f]{3})$/);
  if (m) return '#' + m[1].split('').map((x) => x + x).join('');
  m = c.match(/^rgba?\(([^)]*)\)$/);
  if (m) {
    const p = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number);
    let h = '#' + hex2(p[0]) + hex2(p[1]) + hex2(p[2]);
    if (p.length > 3 && p[3] < 1) h += hex2(p[3] * 255);
    return h;
  }
  return c;
}
function fragHit(cs, frag) {
  let i = cs.indexOf(frag);
  while (i >= 0) {
    if (!/[0-9a-f]/.test(cs[i + frag.length] || '')) return true;
    i = cs.indexOf(frag, i + 1);
  }
  return false;
}
function canon(s) {
  return s.toLowerCase()
    .replace(/rgba?\([^)]*\)|#[0-9a-f]{3,8}\b/g, (c) => canonColor(c))
    .replace(/\s*:\s*/g, ': ').replace(/\s+/g, ' ');
}

const FRAGS = [["#ffffff94","bn-any-ffffff94"],
  ["background: #ffffff38","bn-background-ffffff38"],
  ["background: #ffffffeb","bn-background-ffffffeb"],
  ["color: #1d3336","bn-color-1d3336"],
  ["color: #14262a","bn-color-14262a"],
  ["color: #3a3f42","bn-color-3a3f42"],
  ["color: #3f4649","bn-color-3f4649"],
  ["color: #284346","bn-color-284346"],
  ["background: #ffffff","bn-background-ffffff"],
  ["background: #dce7e8","bn-background-dce7e8"],
  ["background: #e6eeee","bn-background-e6eeee"],
  ["background: #f0f5f5","bn-background-f0f5f5"],
  ["background: #f2f6f6","bn-background-f2f6f6"],
  ["background: #eaf1f1","bn-background-eaf1f1"],
  ["background: #f5f5f2","bn-background-f5f5f2"],
  ["background: #fdf6f5","bn-background-fdf6f5"],
  ["#d3d5d5","bn-any-d3d5d5"],
  ["#d6dfdf","bn-any-d6dfdf"],
  ["#bdbdb9","bn-any-bdbdb9"],
  ["#e0e8e8","bn-any-e0e8e8"],
  ["#e3eaea","bn-any-e3eaea"],
  ["#d3dcdc","bn-any-d3dcdc"],
  ["#dde6e6","bn-any-dde6e6"],
  ["#e6eeee","bn-any-e6eeee"],
  ["#8a8f92","bn-any-8a8f92"],
  ["background: #1d3336","bn-background-1d3336"],
  ["background: #ecf4ef","bn-background-ecf4ef"],
  ["background: #faf3e3","bn-background-faf3e3"],
  ["background: #fbedeb","bn-background-fbedeb"],
  ["background: #e1eaf3","bn-background-e1eaf3"],
  ["background: #f8efe6","bn-background-f8efe6"],
  ["color: #b4443a","bn-color-b4443a"],
  ["color: #96603a","bn-color-96603a"],
  ["color: #8f6210","bn-color-8f6210"],
  ["color: #3e7a57","bn-color-3e7a57"],
  ["color: #3a6896","bn-color-3a6896"],
  ["color: #477176","bn-color-477176"],
  ["color: #5f676a","bn-color-5f676a"],
  ["color: #8a8f92","bn-color-8a8f92"],
  ["background: #d6dfdf","bn-background-d6dfdf"],
  ["background: #bdbdb9","bn-background-bdbdb9"],
  ["background: #e6e6e2","bn-background-e6e6e2"],
  ["background: #e6e6e3","bn-background-e6e6e3"],
  ["background: #d3d3d0","bn-background-d3d3d0"],
  ["color: #0f1c1e","bn-color-0f1c1e"]];
const FONT_SUBS = [[/'IBM Plex Sans Arabic'/g, 'var(--bn-font-plex)'], [/\bAlexandria\b/g, 'var(--bn-font-alexandria)']];
const cache = new Map();

function camel(p) {
  if (p.startsWith('-webkit-')) { const r = camel(p.slice(8)); return 'Webkit' + r[0].toUpperCase() + r.slice(1); }
  return p.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

export function sx(styleString, baseClassName = '') {
  const key = (styleString || '') + '|' + baseClassName;
  if (cache.has(key)) return cache.get(key);
  let s = String(styleString || '');
  for (const [re, r] of FONT_SUBS) s = s.replace(re, r);
  const style = {};
  let depth = 0, cur = '';
  const decls = [];
  for (const ch of s) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { decls.push(cur); cur = ''; } else cur += ch;
  }
  decls.push(cur);
  for (const d of decls) {
    const i = d.indexOf(':');
    if (i < 0) continue;
    const p = d.slice(0, i).trim().toLowerCase();
    if (p) style[camel(p)] = d.slice(i + 1).trim();
  }
  const cs = canon(s);
  const markers = FRAGS.filter(([f]) => fragHit(cs, f)).map(([, c]) => c);
  const className = [baseClassName, ...markers].filter(Boolean).join(' ');
  const res = className ? { style, className } : { style };
  cache.set(key, res);
  return res;
}
