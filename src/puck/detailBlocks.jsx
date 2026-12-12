import { useContext, useEffect, useRef, useState } from 'react';
import { DropZone, createUsePuck, registerOverlayPortal } from '@puckeditor/core';
import { PointList, TimelineCard, explanationLines } from '../component/section/career.jsx';
import { TechStackCard } from '../component/section/techStack.jsx';
import { techIconOptions } from '../component/section/techIcons.jsx';
import Portfolio, { ProjectCard, cardFromPuckItem } from '../component/section/portofolio.jsx';
import { PageMotion } from './motion.jsx';
import SectionHeading, { SectionLink } from '../component/section/SectionHeading.jsx';
import { AboutIntro, AboutTabs } from '../pages/AboutPage.jsx';
import { PortfolioCatalog } from '../pages/PortfolioPage.jsx';
import { SnapFrame } from '../component/section/MobileSnap.jsx';
import ImageField from './ImageField.jsx';
import { PublicZones } from './publicZones.js';
import { Motion } from './motion.jsx';
import schoolSmp from '../assets/smp12.jpg';
import schoolSmk from '../assets/images.png';
import schoolUniv from '../assets/1.webp';

const imageField = {
  type: 'custom',
  label: 'Gambar',
  render: ({ value, onChange }) => <ImageField value={value || ''} onChange={onChange} />,
};

const schoolLogos = {
  'SMP Negeri 1 Surabaya': schoolSmp,
  'SMK Negeri 1 Surabaya': schoolSmk,
  'Universitas Pembangunan Nasional "Veteran" Jawa Timur': schoolUniv,
};

function paragraphsOf(value) {
  if (Array.isArray(value)) return value;
  return String(value || '').split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
}

function projectFromCard(card) {
  return cardFromPuckItem(card);
}

const useEditor = createUsePuck();
const emptyZone = [];

function zoneItems(zones, id, name) {
  return zones?.[`${id}:${name}`] || emptyZone;
}

const skillItemFields = {
  type: 'array',
  label: 'Item',
  arrayFields: {
    name: { type: 'text', label: 'Nama' },
    icon: { type: 'select', label: 'Ikon', options: techIconOptions },
  },
  defaultItemProps: { name: 'React', icon: 'react' },
  getItemSummary: (item) => item.name || 'Item',
};

const pointFields = {
  type: 'array',
  label: 'Penjelasan',
  arrayFields: {
    text: { type: 'textarea', label: 'Poin' },
  },
  defaultItemProps: { text: '' },
  getItemSummary: (item) => item.text || 'Poin',
};

function migratePoints({ props }, legacyKey) {
  if (Array.isArray(props.points) && props.points.length) return { props };
  const points = explanationLines(null, props[legacyKey]).map((text) => ({ text }));
  if (!points.length) return { props };
  return { props: { points, [legacyKey]: '' } };
}

const tagFields = {
  type: 'array',
  label: 'Tag',
  arrayFields: {
    name: { type: 'text', label: 'Nama' },
    icon: { type: 'select', label: 'Ikon', options: techIconOptions },
  },
  defaultItemProps: { name: 'React', icon: 'react' },
  getItemSummary: (item) => item.name || 'Tag',
};

const detailItemFields = {
  type: 'array',
  label: 'Detail (Paragraf / Gambar)',
  arrayFields: {
    type: {
      type: 'select',
      label: 'Tipe Konten',
      options: [
        { label: 'Paragraf', value: 'paragraph' },
        { label: 'Gambar', value: 'image' },
      ],
    },
    text: { type: 'textarea', label: 'Teks Paragraf' },
    imageUrl: imageField,
    caption: { type: 'text', label: 'Keterangan Gambar' },
  },
  defaultItemProps: {
    type: 'paragraph',
    text: 'Paragraf detail baru.',
    imageUrl: '',
    caption: '',
  },
  getItemSummary: (item) => {
    if (item?.type === 'image') return item.caption ? `Gambar: ${item.caption}` : 'Gambar';
    return item?.text ? item.text.slice(0, 40) : 'Paragraf';
  },
};

function migrateDetailItems({ props }) {
  if (Array.isArray(props.detail)) {
    const normalized = props.detail.map((entry) =>
      typeof entry === 'string'
        ? { type: 'paragraph', text: entry, imageUrl: '', caption: '' }
        : entry
    );
    return { props: { ...props, detail: normalized } };
  }
  if (typeof props.detail === 'string' && props.detail.trim()) {
    const normalized = paragraphsOf(props.detail).map((text) => ({
      type: 'paragraph',
      text,
      imageUrl: '',
      caption: '',
    }));
    return { props: { ...props, detail: normalized } };
  }
  return { props };
}

export const detailComponents = {
  PengantarAbout: {
    label: 'About me',
    fields: {
      image: imageField,
      paragraphs: {
        type: 'array',
        label: 'Paragraf',
        arrayFields: { text: { type: 'textarea', label: 'Teks' } },
        defaultItemProps: { text: 'Paragraf baru.' },
        getItemSummary: (item) => item.text || 'Paragraf',
      },
    },
    defaultProps: {
      image: '',
      paragraphs: [
        { text: 'I am a passionate Software Engineer dedicated to transforming complex challenges into efficient, modern, and user-centric web experiences. I focus on building clean, well-architected solutions that blend robust backend logic with intuitive frontend design.' },
        { text: 'Driven by curiosity, I continuously expand my technical skillset across modern frameworks, cloud technologies, and distributed systems to build high-performance software.' },
      ],
    },
    render: ({ image, paragraphs }) => (
      <AboutIntro image={image} paragraphs={(paragraphs || []).map((item) => item.text).filter(Boolean)} />
    ),
  },
  KartuSkill: {
    label: 'Kartu skill',
    fields: {
      title: { type: 'text', label: 'Judul' },
      subtitle: { type: 'text', label: 'Subjudul' },
      headerIcon: { type: 'text', label: 'Ikon' },
      items: skillItemFields,
    },
    defaultProps: {
      title: 'Frontend',
      subtitle: 'Building interfaces & experiences',
      headerIcon: 'layers',
      items: [
        { name: 'React', icon: 'javascript' },
        { name: 'TypeScript', icon: 'data_object' },
      ],
    },
    render: ({ title, subtitle, headerIcon, items }) => (
      <TechStackCard category={{ title, subtitle, headerIcon, items }} />
    ),
  },
  BarisSekolah: {
    label: 'Pendidikan',
    fields: {
      company: { type: 'text', label: 'Nama' },
      period: { type: 'text', label: 'Periode' },
      logoUrl: imageField,
    },
    defaultProps: { company: 'Nama sekolah', period: '2020 - 2024', logoUrl: '' },
    render: ({ company, period, logoUrl }) => (
      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 dark-border-white/10 dark-bg-zinc-900 md-card-surface md-p-5">
        <TimelineCard data={{ company, period, logoUrl: logoUrl || schoolLogos[company] || '' }} />
      </div>
    ),
  },
  KartuKerja: {
    label: 'Pengalaman',
    fields: {
      company: { type: 'text', label: 'Instansi' },
      role: { type: 'text', label: 'Peran' },
      period: { type: 'text', label: 'Periode' },
      location: { type: 'text', label: 'Lokasi' },
      websiteUrl: { type: 'text', label: 'Situs' },
      points: pointFields,
      logoUrl: imageField,
    },
    resolveData: (item) => migratePoints(item, 'description'),
    defaultProps: {
      company: 'Direktorat Teknologi Informasi UNAND',
      role: 'Intern Web Dev',
      period: 'April 2026 - Present',
      location: '',
      websiteUrl: '',
      description: '',
      points: [
        { text: 'Developed an integrated HRIS system, from Figma prototyping and database design to full implementation.' },
      ],
      logoUrl: '',
    },
    render: (props) => (
      <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 dark-border-white/10 dark-bg-zinc-900 md-card-surface md-p-5">
        <TimelineCard data={{ ...props, logoUrl: props.logoUrl || schoolUniv }} accordion />
      </div>
    ),
  },
  BarisPencapaian: {
    label: 'Pencapaian',
    fields: {
      icon: { type: 'text', label: 'Ikon' },
      title: { type: 'text', label: 'Judul' },
      points: pointFields,
    },
    resolveData: (item) => migratePoints(item, 'detail'),
    defaultProps: {
      icon: 'workspace_premium',
      title: 'Pencapaian',
      detail: '',
      points: [{ text: 'Detail pencapaian.' }],
    },
    render: ({ icon, title, detail, points }) => <AchievementRow icon={icon} title={title} detail={detail} points={points} />,
  },
  KartuProyek: {
    label: 'Kartu proyek',
    fields: {
      title: { type: 'text', label: 'Judul' },
      category: { type: 'text', label: 'Kategori' },
      badge: { type: 'text', label: 'Lencana' },
      description: { type: 'textarea', label: 'Ringkasan' },
      detail: detailItemFields,
      imageUrl: imageField,
      tags: tagFields,
    },
    resolveData: migrateDetailItems,
    defaultProps: {
      title: 'Proyek baru',
      category: 'Web',
      badge: 'Web',
      description: 'Ringkasan singkat proyek.',
      detail: [{ type: 'paragraph', text: 'Jelaskan detail proyek di sini.', imageUrl: '', caption: '' }],
      imageUrl: '',
      tags: [],
    },
    render: ({ title, category, badge, description, detail, imageUrl, tags }) => {
      const name = category || badge || 'Web';
      return (
        <ProjectCardShell>
          <ProjectCard
            project={{
              id: title,
              title,
              category: name,
              badge: badge || name,
              description,
              detail: Array.isArray(detail) ? detail : paragraphsOf(detail),
              imageUrl: imageUrl || '',
              tags: tags || [],
            }}
          />
        </ProjectCardShell>
      );
    },
  },
  BingkaiAbout: {
    label: 'Kerangka about',
    fields: {},
    defaultProps: {},
    render: AboutFrame,
  },
  BingkaiSkill: {
    label: 'Kelompok skill',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
    },
    defaultProps: { index: '02', title: 'TechStack' },
    render: SkillFrame,
  },
  BingkaiPortofolio: {
    label: 'Kelompok portfolio',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
    },
    defaultProps: { index: '03', title: 'Portfolio' },
    render: PortfolioFrame,
  },
  BingkaiKatalog: {
    label: 'Kerangka portfolio',
    fields: {},
    defaultProps: {},
    render: CatalogFrame,
  },
  BingkaiPendidikan: {
    label: 'Kerangka pendidikan',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
    },
    defaultProps: { index: '01', title: 'Education' },
    render: EducationFrame,
  },
  BingkaiPengalaman: {
    label: 'Kerangka pengalaman',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
    },
    defaultProps: { index: '02', title: 'Experience' },
    render: ExperienceFrame,
  },
  BingkaiPencapaian: {
    label: 'Kerangka pencapaian',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
    },
    defaultProps: { index: '03', title: 'Achievements' },
    render: AchievementFrame,
  },
};

function AchievementRow({ icon, title, detail, points }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const lines = explanationLines(points, detail);
  const toggle = () => setOpen((current) => !current);
  useEffect(() => {
    if (!rootRef.current) return undefined;
    return registerOverlayPortal(rootRef.current);
  }, []);
  return (
    <div ref={rootRef} className="rounded-lg border border-neutral-200 bg-white px-3 py-2.5 dark-border-white/10 dark-bg-zinc-900 md-card-surface md-p-5">
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={toggle}
        onKeyDown={(event) => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          toggle();
        }}
        className="d-flex w-100 cursor-pointer touch-manipulation align-items-center gap-3 bg-transparent p-0 text-start"
      >
        <span className="d-flex h-10 w-10 flex-shrink-0 align-items-center justify-content-center rounded-lg border border-neutral-200 bg-neutral-100 text-neutral-900 dark-border-white/10 dark-bg-white/10 dark-text-zinc-100">
          <span className="material-symbols-outlined text-[20px]">{icon}</span>
        </span>
        <span className="min-w-0 flex-fill text-truncate text-[13px] fw-semibold leading-tight text-neutral-900 dark-text-zinc-100">{title}</span>
        <span className="d-flex h-7 w-7 flex-shrink-0 align-items-center justify-content-center rounded-lg border border-neutral-200 bg-white text-neutral-800 dark-border-white/10 dark-bg-zinc-900 dark-text-zinc-200">
          <svg className={`h-3.5 w-3.5 ${open ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </div>
      {open ? <PointList points={lines} /> : null}
    </div>
  );
}

function AboutFrame(props) {
  const zones = useContext(PublicZones);
  if (zones) return <AboutFrameView {...props} zones={zones} />;
  return <AboutFrameEditor {...props} />;
}

function AboutFrameEditor({ id }) {
  const education = useEditor((state) => zoneItems(state.appState?.data?.zones, id, 'education').length);
  const experience = useEditor((state) => zoneItems(state.appState?.data?.zones, id, 'experience').length);
  const achievements = useEditor((state) => zoneItems(state.appState?.data?.zones, id, 'achievements').length);
  return <AboutFrameView id={id} counts={{ education, experience, achievements }} />;
}

function AboutFrameView({ id, zones, counts }) {
  const totals = counts || {
    education: zoneItems(zones, id, 'education').length,
    experience: zoneItems(zones, id, 'experience').length,
    achievements: zoneItems(zones, id, 'achievements').length,
  };
  return (
    <>
      <section className="d-flex flex-column gap-12 pt-4 md-gap-16 md-pt-6">
        <Motion>
          <DropZone zone="pengantar" allow={['PengantarAbout']} minEmptyHeight="96px" />
        </Motion>
        <div>
          <h2 className="mb-4 text-xs fw-semibold text-uppercase tracking-[0.2em] text-neutral-500 dark-text-zinc-400">Skills</h2>
          <SnapFrame>
            <DropZone zone="skills" allow={['KartuSkill']} className="snap-row" style={{ height: 'auto' }} minEmptyHeight="120px" />
          </SnapFrame>
        </div>
      </section>
      <AboutTabs
        counts={totals}
        panels={{
          education: <DropZone zone="education" allow={['BarisSekolah']} className="d-flex flex-column gap-3" style={{ height: 'auto' }} minEmptyHeight="72px" />,
          experience: <DropZone zone="experience" allow={['KartuKerja']} className="d-flex flex-column gap-3" style={{ height: 'auto' }} minEmptyHeight="72px" />,
          achievements: <DropZone zone="achievements" allow={['BarisPencapaian']} className="d-flex flex-column gap-3" style={{ height: 'auto' }} minEmptyHeight="72px" />,
        }}
      />
    </>
  );
}

function HistoryFrame({ index, title, allow, childrenClass }) {
  return (
    <section className="w-100">
      <SectionHeading index={index} eyebrow={title} />
      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white dark-border-white/10 dark-bg-zinc-900">
        <DropZone zone="kartu" allow={allow} className={childrenClass} style={{ height: 'auto' }} minEmptyHeight="96px" />
      </div>
    </section>
  );
}

function EducationFrame({ index, title }) {
  return <HistoryFrame index={index} title={title} allow={['BarisSekolah']} childrenClass="d-flex flex-column gap-6 p-5 sm-p-6 md-p-8" />;
}

function ExperienceFrame({ index, title }) {
  return <HistoryFrame index={index} title={title} allow={['KartuKerja']} childrenClass="d-flex flex-column gap-6 p-5 sm-p-6 md-p-8" />;
}

function AchievementFrame({ index, title }) {
  return <HistoryFrame index={index} title={title} allow={['BarisPencapaian']} childrenClass="d-flex flex-column gap-6 p-5 sm-p-6 md-p-8" />;
}

function SkillFrame({ index, title }) {
  return (
    <section className="w-100">
      <Motion>
        <SectionHeading index={index} eyebrow={title} />
      </Motion>
      <SnapFrame>
        <DropZone zone="kartu" allow={['KartuSkill']} className="snap-row" style={{ height: 'auto' }} minEmptyHeight="120px" />
      </SnapFrame>
    </section>
  );
}

function ProjectCardShell({ children }) {
  const published = useContext(PageMotion);
  const rootRef = useRef(null);
  useEffect(() => {
    if (!published || !rootRef.current) return undefined;
    return registerOverlayPortal(rootRef.current);
  }, [published]);
  return <div ref={rootRef} className="h-100">{children}</div>;
}

function PortfolioFrame({ index, title }) {
  const published = useContext(PageMotion);
  return (
    <section className="w-100">
      {published ? null : (
        <p className="mb-4 rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
          Kartu beranda memakai data halaman Portofolio (maks. 3). Edit kartu di editor halaman Portofolio, taruh Kartu proyek ke dalam Kerangka portfolio.
        </p>
      )}
      <Portfolio index={index} title={title} />
    </section>
  );
}

function CatalogFrame(props) {
  const zones = useContext(PublicZones);
  if (zones) {
    const cards = zoneItems(zones, props.id, 'kartu').map(projectFromCard).filter(Boolean);
    return <PortfolioCatalog projects={cards} />;
  }
  return <CatalogFrameEditor {...props} />;
}

function CatalogFrameEditor({ id }) {
  const cards = useEditor((state) => zoneItems(state.appState?.data?.zones, id, 'kartu'));
  return <CatalogFrameView cards={cards} />;
}

function CatalogFrameView({ cards }) {
  const bar = useRef(null);
  const names = ['All', ...new Set(cards.map((card) => card.props?.category || card.props?.badge || 'Web'))];
  useEffect(() => {
    if (!bar.current) return undefined;
    return registerOverlayPortal(bar.current, { disableDrag: true });
  }, [names.join('|')]);
  const countFor = (name) => (name === 'All'
    ? cards.length
    : cards.filter((card) => (card.props?.category || card.props?.badge || 'Web') === name).length);
  return (
    <Motion>
    <section className="position-relative isolate w-100 pb-8 pt-10 text-neutral-900 md-pt-16 dark-text-zinc-100">
      <div ref={bar} className="mb-8 d-flex gap-2 overflow-x-auto pb-1">
        {names.map((name) => {
          const selected = name === 'All';
          return (
            <span
              key={name}
              className={`d-inline-flex flex-shrink-0 align-items-center gap-2 text-nowrap rounded-lg border px-4 py-2 text-sm fw-semibold ${selected ? 'border-neutral-900 bg-neutral-100 text-neutral-950 dark-border-zinc-100 dark-bg-white/10 dark-text-zinc-50' : 'border-neutral-200 bg-white text-neutral-700 dark-border-white/10 dark-bg-zinc-900 dark-text-zinc-300'}`}
            >
              {name}
              <span className={`rounded-lg px-1.5 text-[11px] fw-bold ${selected ? 'bg-neutral-200 text-neutral-800 dark-bg-white/15 dark-text-zinc-200' : 'bg-neutral-100 text-neutral-500 dark-bg-white/10 dark-text-zinc-400'}`}>{countFor(name)}</span>
            </span>
          );
        })}
      </div>
      <DropZone zone="kartu" allow={['KartuProyek']} className="d-grid w-100 grid-cols-1 align-items-stretch gap-8 sm-grid-cols-2 lg-grid-cols-3" style={{ height: 'auto' }} minEmptyHeight="160px" />
    </section>
    </Motion>
  );
}

export const detailComponentNames = ['PengantarAbout', 'KartuSkill', 'BarisSekolah', 'KartuKerja', 'BarisPencapaian', 'KartuProyek', 'BingkaiAbout', 'BingkaiPendidikan', 'BingkaiPengalaman', 'BingkaiPencapaian', 'BingkaiKatalog'];
