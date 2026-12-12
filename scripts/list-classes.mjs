import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const root = join(import.meta.dirname, '..', 'src');

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.jsx?$/.test(extname(p))) out.push(p);
  }
  return out;
}

const counts = new Map();
for (const file of walk(root)) {
  const text = readFileSync(file, 'utf8');
  const re = /(?:className\s*=\s*)?(?:"([^"]+)"|'([^']+)'|`([^`]+)`)/g;
  let m;
  while ((m = re.exec(text))) {
    const s = m[1] || m[2] || m[3] || '';
    if (!/[a-z]/.test(s) || s.length > 800) continue;
    for (const raw of s.split(/\s+/)) {
      const c = raw.trim();
      if (!c || c.includes('${') || c.includes('{') || c.includes('/') && !c.startsWith('bg-') && !c.includes('dark')) continue;
      if (!/^[a-zA-Z0-9_:[\]%./!-]+$/.test(c)) continue;
      counts.set(c, (counts.get(c) || 0) + 1);
    }
  }
}

const arr = [...counts.entries()].sort((a, b) => b[1] - a[1]);
console.log('unique', arr.length);
console.log(arr.map(([c, n]) => `${n}\t${c}`).join('\n'));
