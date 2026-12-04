import { useRef } from 'react';
import { useFrameFix } from './frameFix.js';
import App from '../App.jsx';
import AboutPage from '../pages/AboutPage.jsx';
import BlogPage from '../pages/BlogPage.jsx';
import { BlogDetailView } from '../pages/BlogDetailPage.jsx';
import ContactPage from '../pages/ContactPage.jsx';
import PortfolioPage from '../pages/PortfolioPage.jsx';

export function SitePreview({ children }) {
  const frame = useRef(null);
  useFrameFix(frame);
  return <div ref={frame} className="min-h-full">{children}</div>;
}

export const pageComponentNames = ['HalamanBeranda', 'HalamanAbout', 'HalamanPortfolio', 'HalamanKontak', 'HalamanBlog', 'HalamanDetailBlog'];

export const pageComponents = {
  HalamanBeranda: {
    label: 'Beranda',
    fields: {},
    defaultProps: {},
    render: () => <App />,
  },
  HalamanAbout: {
    label: 'About',
    fields: {},
    defaultProps: {},
    render: () => <AboutPage />,
  },
  HalamanPortfolio: {
    label: 'Portfolio',
    fields: {},
    defaultProps: {},
    render: () => <PortfolioPage />,
  },
  HalamanKontak: {
    label: 'Kontak',
    fields: {},
    defaultProps: {},
    render: () => <ContactPage />,
  },
  HalamanBlog: {
    label: 'Blog',
    fields: {},
    defaultProps: {},
    render: () => <BlogPage />,
  },
  HalamanDetailBlog: {
    label: 'Detail blog',
    fields: {
      slug: { type: 'text', label: 'Slug tulisan' },
    },
    defaultProps: { slug: 'shipping-a-dark-portfolio' },
    render: ({ slug }) => <BlogDetailView slug={slug} />,
  },
};
