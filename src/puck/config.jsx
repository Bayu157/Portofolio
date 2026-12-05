import { cloneElement, isValidElement } from 'react';
import ContentLayout from '../component/layout/ContentLayout.jsx';
import { SitePreview } from './pageBlocks.jsx';
import { portfolioComponents } from './portfolioBlocks.jsx';
import { blogPageComponentNames } from './blogPageBlocks.jsx';
import { blogPuckConfig } from './blogConfig.jsx';
import { siteComponentNames } from './siteBlocks.jsx';
import { detailComponents } from './detailBlocks.jsx';

const layouts = {
  home: { contentClass: 'pb-20 md-pb-16', innerClassName: 'gap-0', paddingClass: 'px-4 md-px-8 lg-px-12', zoneClass: 'd-flex flex-column gap-24 md-gap-32', homeDots: true },
  about: { contentClass: 'pb-20 md-pb-16', innerClassName: 'gap-0', paddingClass: 'px-4 md-px-8 lg-px-12', zoneClass: 'd-flex flex-column gap-16 md-gap-24' },
  portfolio: { contentClass: 'pb-20 md-pb-16', innerClassName: 'gap-0', paddingClass: 'px-4 md-px-8 lg-px-12', zoneClass: 'd-flex flex-column gap-10' },
  contact: { contentClass: 'pb-20 md-pb-16', innerClassName: 'gap-0', paddingClass: 'px-5 md-px-48', maxWidth: 'md-max-w-7xl', zoneClass: 'd-flex w-100 flex-column gap-8' },
  blog: { contentClass: '', innerClassName: 'gap-0', paddingClass: 'px-5 md-px-48', zoneClass: 'd-flex w-100 flex-column gap-8' },
  detail: { contentClass: '', innerClassName: 'gap-0', paddingClass: 'px-5 md-px-48', zoneClass: 'd-flex w-100 flex-column gap-8' },
};

export const puckConfig = {
  root: {
    fields: {
      title: { type: 'text', label: 'Judul Halaman' },
      layout: {
        type: 'select',
        label: 'Kerangka',
        options: [
          { label: 'Beranda', value: 'home' },
          { label: 'About', value: 'about' },
          { label: 'Portfolio', value: 'portfolio' },
          { label: 'Kontak', value: 'contact' },
          { label: 'Blog', value: 'blog' },
          { label: 'Detail', value: 'detail' },
        ],
      },
    },
    defaultProps: {
      title: 'Judul Halaman',
      layout: 'home',
    },
    render: ({ children, layout = 'home' }) => {
      const frame = layouts[layout] || layouts.home;
      const content = isValidElement(children)
        ? cloneElement(children, {
          className: [children.props.className, frame.zoneClass].filter(Boolean).join(' '),
          style: { ...children.props.style, height: 'auto' },
        })
        : children;
      const { zoneClass, ...layoutProps } = frame;
      return (
        <SitePreview>
          <ContentLayout withAside={false} {...layoutProps}>
            {content}
          </ContentLayout>
        </SitePreview>
      );
    },
  },
  categories: {
    beranda: {
      title: 'Beranda',
      components: ['Hero', 'Galeri', 'BingkaiSkill', 'KartuSkill', 'BingkaiPortofolio', 'AjakanKontak'],
      defaultExpanded: true,
    },
    tentang: {
      title: 'About',
      components: ['BingkaiAbout', 'PengantarAbout', 'KartuSkill', 'BingkaiPendidikan', 'BarisSekolah', 'BingkaiPengalaman', 'KartuKerja', 'BingkaiPencapaian', 'BarisPencapaian'],
      defaultExpanded: true,
    },
    portfolio: {
      title: 'Portfolio',
      components: ['BingkaiKatalog', 'KartuProyek'],
      defaultExpanded: true,
    },
    kontak: {
      title: 'Kontak',
      components: ['Contact'],
      defaultExpanded: true,
    },
    blog: {
      title: 'Blog',
      components: blogPageComponentNames,
      defaultExpanded: true,
    },
    tulisan: {
      title: 'Tulisan',
      components: ['Paragraf', 'Gambar', 'Daftar', 'Kode'],
      defaultExpanded: false,
    },
    lain: {
      title: 'Lainnya',
      components: siteComponentNames.filter((name) => name !== 'Galeri' && name !== 'AjakanKontak' && name !== 'Tentang' && name !== 'KatalogPortfolio'),
      defaultExpanded: false,
    },
  },
  components: {
    ...portfolioComponents,
    ...detailComponents,
    ...blogPuckConfig.components,
  },
};
