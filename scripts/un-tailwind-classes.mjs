import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = join(import.meta.dirname, '..');
const variants = [
  'focus-visible',
  'motion-reduce',
  'group-hover',
  'placeholder',
  'selection',
  'disabled',
  'marker',
  'active',
  'after',
  'first',
  'hover',
  'focus',
  'last',
  'dark',
  'sm',
  'md',
  'lg',
  'xl',
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.jsx?$/.test(extname(p))) out.push(p);
  }
  return out;
}

let changed = 0;
for (const file of walk(join(root, 'src'))) {
  let text = readFileSync(file, 'utf8');
  const before = text;
  for (const v of variants) {
    text = text.replace(new RegExp(`(^|["'\`\\s])${v}:`, 'g'), `$1${v}-`);
  }
  text = text.replace(/-(hover|focus|after|placeholder|disabled|marker|group-hover|active):/g, '-$1-');
  if (text !== before) {
    writeFileSync(file, text);
    changed += 1;
    console.log(file.slice(root.length + 1));
  }
}
console.log('updated', changed);
