import { createContext, useContext } from 'react';
import Reveal from '../component/section/Reveal.jsx';

export const PageMotion = createContext(false);

export function Motion({ delay = 0, className = '', children }) {
  const enabled = useContext(PageMotion);
  if (!enabled) return children;
  return <Reveal delay={delay} className={className}>{children}</Reveal>;
}
