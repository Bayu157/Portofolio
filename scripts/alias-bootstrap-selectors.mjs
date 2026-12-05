import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const file = join(root, 'src/styles/utilities-compat.css');

const MAP = {
  'pointer-events-none': 'pe-none',
  'pointer-events-auto': 'pe-auto',
  'select-none': 'user-select-none',
  'select-all': 'user-select-all',
  'select-text': 'user-select-auto',
  'whitespace-nowrap': 'text-nowrap',
  'sr-only': 'visually-hidden',
  'inline-flex': 'd-inline-flex',
  'inline-block': 'd-inline-block',
  'md-inline-flex': 'd-md-inline-flex',
  'sm-inline-flex': 'd-sm-inline-flex',
  'lg-inline-flex': 'd-lg-inline-flex',
  'xl-inline-flex': 'd-xl-inline-flex',
  'md-inline-block': 'd-md-inline-block',
  'lg-flex-row': 'flex-lg-row',
  'md-flex-row': 'flex-md-row',
  'sm-flex-row': 'flex-sm-row',
  'xl-flex-row': 'flex-xl-row',
  'lg-flex-col': 'flex-lg-column',
  'md-flex-col': 'flex-md-column',
  'sm-flex-col': 'flex-sm-column',
  'xl-flex-col': 'flex-xl-column',
  'flex-col-reverse': 'flex-column-reverse',
  'flex-row-reverse': 'flex-row-reverse',
  'flex-col': 'flex-column',
  'xl-flex': 'd-xl-flex',
  'lg-flex': 'd-lg-flex',
  'md-flex': 'd-md-flex',
  'sm-flex': 'd-sm-flex',
  'xl-hidden': 'd-xl-none',
  'lg-hidden': 'd-lg-none',
  'md-hidden': 'd-md-none',
  'sm-hidden': 'd-sm-none',
  'xl-block': 'd-xl-block',
  'lg-block': 'd-lg-block',
  'md-block': 'd-md-block',
  'sm-block': 'd-sm-block',
  'md-grid': 'd-md-grid',
  'lg-grid': 'd-lg-grid',
  'sm-grid': 'd-sm-grid',
  'items-baseline': 'align-items-baseline',
  'items-stretch': 'align-items-stretch',
  'items-center': 'align-items-center',
  'items-start': 'align-items-start',
  'items-end': 'align-items-end',
  'md-items-center': 'align-items-md-center',
  'md-items-start': 'align-items-md-start',
  'md-items-end': 'align-items-md-end',
  'md-items-stretch': 'align-items-md-stretch',
  'lg-items-center': 'align-items-lg-center',
  'sm-items-center': 'align-items-sm-center',
  'sm-items-end': 'align-items-sm-end',
  'justify-between': 'justify-content-between',
  'justify-around': 'justify-content-around',
  'justify-evenly': 'justify-content-evenly',
  'justify-center': 'justify-content-center',
  'justify-start': 'justify-content-start',
  'justify-end': 'justify-content-end',
  'md-justify-between': 'justify-content-md-between',
  'md-justify-center': 'justify-content-md-center',
  'md-justify-start': 'justify-content-md-start',
  'md-justify-end': 'justify-content-md-end',
  'lg-justify-between': 'justify-content-lg-between',
  'lg-justify-center': 'justify-content-lg-center',
  'sm-justify-between': 'justify-content-sm-between',
  'sm-justify-center': 'justify-content-sm-center',
  'sm-justify-start': 'justify-content-sm-start',
  'self-stretch': 'align-self-stretch',
  'self-center': 'align-self-center',
  'self-start': 'align-self-start',
  'self-end': 'align-self-end',
  'md-self-start': 'align-self-md-start',
  'md-self-center': 'align-self-md-center',
  'sm-self-auto': 'align-self-sm-auto',
  'shrink-0': 'flex-shrink-0',
  'grow-0': 'flex-grow-0',
  'grow': 'flex-grow-1',
  'flex-1': 'flex-fill',
  'flex': 'd-flex',
  'hidden': 'd-none',
  'block': 'd-block',
  'inline': 'd-inline',
  'grid': 'd-grid',
  'relative': 'position-relative',
  'absolute': 'position-absolute',
  'fixed': 'position-fixed',
  'sticky': 'position-sticky',
  'static': 'position-static',
  'w-full': 'w-100',
  'h-full': 'h-100',
  'max-w-full': 'mw-100',
  'h-screen': 'vh-100',
  'min-h-screen': 'min-vh-100',
  'ml-auto': 'ms-auto',
  'mr-auto': 'me-auto',
  'text-left': 'text-start',
  'text-right': 'text-end',
  'md-text-left': 'text-md-start',
  'md-text-center': 'text-md-center',
  'md-text-right': 'text-md-end',
  'lg-text-left': 'text-lg-start',
  'sm-text-center': 'text-sm-center',
  'font-bold': 'fw-bold',
  'font-semibold': 'fw-semibold',
  'font-medium': 'fw-medium',
  'font-normal': 'fw-normal',
  'font-light': 'fw-light',
  'uppercase': 'text-uppercase',
  'lowercase': 'text-lowercase',
  'capitalize': 'text-capitalize',
  'truncate': 'text-truncate',
  'italic': 'fst-italic',
};

let text = readFileSync(file, 'utf8');
if (text.includes('.d-flex {') || text.includes('.flex, .d-flex')) {
  console.log('aliases already present');
  process.exit(0);
}

const entries = Object.entries(MAP).sort((a, b) => b[0].length - a[0].length);
let count = 0;
for (const [from, to] of entries) {
  if (from === to) continue;
  const esc = from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![A-Za-z0-9_-])\\.${esc}(?=[\\s,{])`, 'g');
  const next = text.replace(re, (match) => {
    count += 1;
    return `${match}, .${to}`;
  });
  text = next;
}

writeFileSync(file, text);
console.log('aliased', count);
