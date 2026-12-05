import { useEffect, useMemo, useRef, useState } from 'react';
import ContentLayout from '../component/layout/ContentLayout.jsx';
import { ProjectCard, ProjectDetailModal, usePublishedPortfolioCards } from '../component/section/portofolio.jsx';
import Reveal from '../component/section/Reveal.jsx';

function CategoryScroller({ categories, category, onChange, countFor }) {
  const scroller = useRef(null);
  const [edge, setEdge] = useState({ left: false, right: false });

  const updateEdge = () => {
    const node = scroller.current;
    if (!node) return;
    setEdge({
      left: node.scrollLeft > 2,
      right: node.scrollLeft + node.clientWidth < node.scrollWidth - 2,
    });
  };

  useEffect(() => {
    updateEdge();
    const node = scroller.current;
    if (!node) return undefined;
    node.addEventListener('scroll', updateEdge, { passive: true });
    window.addEventListener('resize', updateEdge);
    return () => {
      node.removeEventListener('scroll', updateEdge);
      window.removeEventListener('resize', updateEdge);
    };
  }, [categories]);

  return (
    <div className="position-relative mb-8">
      {edge.left ? (
        <div
          className="edge-fade-left pe-none position-absolute inset-y-0 left-0 z-10 w-20 backdrop-blur-[1px]"
          style={{ maskImage: 'linear-gradient(to right, black, transparent)', WebkitMaskImage: 'linear-gradient(to right, black, transparent)' }}
        />
      ) : null}
      {edge.right ? (
        <div
          className="edge-fade-right pe-none position-absolute inset-y-0 right-0 z-10 w-20 backdrop-blur-[1px]"
          style={{ maskImage: 'linear-gradient(to left, black, transparent)', WebkitMaskImage: 'linear-gradient(to left, black, transparent)' }}
        />
      ) : null}
      <div
        ref={scroller}
        className="d-flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((name) => {
          const selected = name === category;
          return (
            <button
              key={name}
              type="button"
              onClick={() => onChange(name)}
              aria-pressed={selected}
              className={`cursor-pointer d-inline-flex flex-shrink-0 align-items-center gap-2 text-nowrap rounded-lg border px-4 py-2 text-sm fw-semibold ${selected ? 'border-neutral-900 bg-neutral-100 text-neutral-950 dark-border-zinc-100 dark-bg-white/10 dark-text-zinc-50' : 'border-neutral-200 bg-white text-neutral-700 dark-border-white/10 dark-bg-zinc-900 dark-text-zinc-300'}`}
            >
              {name}
              <span className={`rounded-lg px-1.5 text-[11px] fw-bold ${selected ? 'bg-neutral-200 dark-bg-white/15 text-neutral-800 dark-text-zinc-200' : 'bg-neutral-100 dark-bg-white/10 text-neutral-500 dark-text-zinc-400'}`}>
                {countFor(name)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function PortfolioCatalog({ projects: projectsProp }) {
  const loaded = usePublishedPortfolioCards();
  const projects = Array.isArray(projectsProp) && projectsProp.length ? projectsProp : loaded;
  const [category, setCategory] = useState('All');
  const [selected, setSelected] = useState(null);
  const categories = useMemo(() => {
    const names = projects.map((project) => project.category || project.badge || 'Web');
    return ['All', ...new Set(names)];
  }, [projects]);
  const visible = category === 'All'
    ? projects
    : projects.filter((project) => (project.category || project.badge || 'Web') === category);

  const countFor = (name) => (name === 'All'
    ? projects.length
    : projects.filter((project) => (project.category || project.badge || 'Web') === name).length);

  return (
    <>
      <section className="position-relative isolate w-100 pb-8 pt-2 text-neutral-900 dark-text-zinc-100 md-pt-4">
        <CategoryScroller categories={categories} category={category} onChange={setCategory} countFor={countFor} />

        <div key={category} className="d-grid w-100 grid-cols-1 align-items-stretch gap-6 sm-grid-cols-2 lg-grid-cols-3">
          {visible.map((project, cardIndex) => (
            <Reveal key={project.id} delay={(cardIndex % 3) * 80} className="h-100">
              <div className="lift h-100">
                <ProjectCard project={project} onSelect={setSelected} />
              </div>
            </Reveal>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="rounded-lg border border-dashed border-neutral-300 dark-border-white/15 px-6 py-16 text-center text-sm text-neutral-500 dark-text-zinc-400">Belum ada proyek di kategori ini.</p>
        ) : null}
      </section>
      <ProjectDetailModal project={selected} onClose={() => setSelected(null)} />
    </>
  );
}

export default function PortfolioPage() {
  return (
    <ContentLayout withAside={false} contentClass="pb-20 md-pb-12" innerClassName="gap-0">
      <PortfolioCatalog />
    </ContentLayout>
  );
}
