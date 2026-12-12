import { useEffect, useRef, useState } from 'react';
import { registerOverlayPortal } from '@puckeditor/core';
import ContentLayout from '../component/layout/ContentLayout.jsx';
import { TimelineCard, educationData, experienceData } from '../component/section/career.jsx';
import { MobileSnap } from '../component/section/MobileSnap.jsx';
import { TechStackCard, techCategories } from '../component/section/techStack.jsx';
import profileImg from '../assets/404.jpg';
import { useMediaUrl } from '../cms/useCms.js';

const ABOUT_COPY = [
  'I am a passionate Software Engineer dedicated to transforming complex challenges into efficient, modern, and user-centric web experiences. I focus on building clean, well-architected solutions that blend robust backend logic with intuitive frontend design.',
  'Driven by curiosity, I continuously expand my technical skillset across modern frameworks, cloud technologies, and distributed systems to build high-performance software.',
];

const ACHIEVEMENTS = [
  { icon: 'hub', title: 'HRIS terintegrasi', detail: 'Membangun alur administrasi SDM dari prototipe sampai implementasi.' },
  { icon: 'dashboard_customize', title: 'Antarmuka yang konsisten', detail: 'Menyatukan kartu, navigasi, dan tipografi agar tetap nyaman dibaca.' },
  { icon: 'groups', title: 'Kolaborasi lintas peran', detail: 'Bekerja bersama desain dan tim produk tanpa kehilangan kualitas kode.' },
];

function ItemList({ children }) {
  return <ul className="d-flex flex-column divide-y divide-neutral-200/80 dark-divide-white/10">{children}</ul>;
}

function TabContent({ tab }) {
  if (tab === 'education') {
    return (
      <ItemList>
        {educationData.map((item) => (
          <li key={item.id} className="py-5 first-pt-0 last-pb-0">
            <TimelineCard data={item} />
          </li>
        ))}
      </ItemList>
    );
  }
  if (tab === 'experience') {
    return (
      <ul className="d-flex flex-column gap-4">
        {experienceData.map((item) => (
          <li key={item.id} className="card-surface rounded-lg p-4 sm-p-5">
            <TimelineCard data={item} accordion />
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ItemList>
      {ACHIEVEMENTS.map((item) => (
        <li key={item.title} className="d-flex gap-4 py-5 first-pt-0 last-pb-0">
          <span className="mt-0.5 d-flex h-12 w-12 flex-shrink-0 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 bg-neutral-100 dark-bg-white/10 text-neutral-900 dark-text-zinc-100">
            <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
          </span>
          <div>
            <h3 className="text-base fw-bold leading-snug text-neutral-900 dark-text-zinc-100">{item.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark-text-zinc-400">{item.detail}</p>
          </div>
        </li>
      ))}
    </ItemList>
  );
}

export function AboutTabs({ counts, panels }) {
  const tabs = [
    { id: 'education', label: 'Education', icon: 'school', count: counts?.education ?? educationData.length },
    { id: 'experience', label: 'Experience', icon: 'work', count: counts?.experience ?? experienceData.length },
    { id: 'achievements', label: 'Achievements', icon: 'workspace_premium', count: counts?.achievements ?? ACHIEVEMENTS.length },
  ];
  const [active, setActive] = useState('education');
  const bar = useRef(null);
  useEffect(() => {
    if (!panels || !bar.current) return undefined;
    return registerOverlayPortal(bar.current, { disableDrag: true });
  }, [Boolean(panels), tabs[0].count, tabs[1].count, tabs[2].count]);

  const onTabKey = (event, index) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = tabs[(index + step + tabs.length) % tabs.length];
    setActive(next.id);
    document.getElementById(`about-tab-${next.id}`)?.focus();
  };

  return (
    <section className="mt-10 md-mt-16">
      <div role="tablist" aria-label="Riwayat" className="d-none gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden d-md-flex justify-content-md-center">
        <div ref={bar} className="d-flex w-max gap-2 md-w-fit">
          {tabs.map((tab, index) => {
            const selected = tab.id === active;
            return (
              <button
                key={tab.id}
                id={`about-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls="about-tabpanel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(tab.id)}
                onKeyDown={(event) => onTabKey(event, index)}
                className={`d-inline-flex flex-shrink-0 cursor-pointer align-items-center gap-2 text-nowrap rounded-lg border px-3 py-2 text-sm fw-semibold ${selected ? 'border-neutral-900 bg-neutral-100 text-neutral-950 dark-border-zinc-100 dark-bg-white/10 dark-text-zinc-50' : 'border-neutral-200 bg-white text-neutral-600 dark-border-white/10 dark-bg-zinc-900 dark-text-zinc-300'}`}
              >
                <span className="material-symbols-outlined text-[18px]">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-6 d-flex flex-column gap-8">
        {tabs.map((tab) => {
          const content = panels?.[tab.id] || <TabContent tab={tab.id} />;
          return (
            <section key={tab.id} className={active === tab.id ? 'd-block' : 'd-block d-md-none'}>
              <div className="mb-3 d-flex align-items-center gap-2 d-md-none">
                <span className="material-symbols-outlined text-[18px] text-neutral-700 dark-text-zinc-300">{tab.icon}</span>
                <h3 className="text-xs fw-semibold text-uppercase tracking-[0.18em] text-neutral-800 dark-text-zinc-200">{tab.label}</h3>
              </div>
              <div className={!panels && tab.id !== 'experience' ? 'rounded-lg border border-neutral-200 bg-white p-4 dark-border-white/10 dark-bg-zinc-900' : ''}>
                {content}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}

export function AboutIntro({ paragraphs = ABOUT_COPY, image }) {
  const photo = useMediaUrl(image) || profileImg;
  return (
    <div className="card-surface d-flex flex-column flex-md-row align-items-md-center justify-content-md-between gap-6 rounded-lg p-5 sm-p-8 md-p-10">
      <div className="d-flex min-w-0 flex-fill flex-column gap-5">
        <h1 className="d-inline-flex w-fit align-items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-1 text-[11px] fw-semibold text-uppercase tracking-[0.2em] text-neutral-700 dark-border-white/10 dark-bg-zinc-900 dark-text-white">
          <span className="material-symbols-outlined text-[14px]">person</span>
          About Me
        </h1>
        <div className="d-flex w-100 max-w-3xl flex-column gap-4">
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="w-100 text-justify text-sm leading-relaxed text-neutral-600 sm-text-base dark-text-white">{paragraph}</p>
          ))}
        </div>
      </div>

      <div className="mx-auto w-100 max-w-xs flex-shrink-0 md-mx-0 md-w-56 lg-w-64">
        <div className="aspect-square w-100 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-100 p-1.5 shadow-sm dark-border-white/10 dark-bg-white/10">
          <img src={photo} alt="Profile" className="h-100 w-100 rounded-lg object-cover" />
        </div>
      </div>
    </div>
  );
}

export function AboutSkills({ items = techCategories }) {
  return (
    <div>
      <h2 className="mb-4 text-xs fw-semibold text-uppercase tracking-[0.2em] text-neutral-500 dark-text-zinc-400">Skills</h2>
      <MobileSnap items={items} renderItem={(category) => <TechStackCard category={category} />} />
      <div className="d-none gap-4 d-md-grid md-grid-cols-3">
        {items.map((category) => (
          <TechStackCard key={category.id || category.title} category={category} />
        ))}
      </div>
    </div>
  );
}

export function AboutContent() {
  return (
    <>
      <section className="d-flex flex-column gap-8 pt-8 md-pt-14">
        <AboutIntro />
        <AboutSkills />
      </section>
      <AboutTabs />
    </>
  );
}

export default function AboutPage() {
  return (
    <ContentLayout withAside={false} contentClass="pb-20 md-pb-16" innerClassName="gap-0">
      <AboutContent />
    </ContentLayout>
  );
}
