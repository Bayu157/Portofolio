import { TechGlyph } from './techIcons.jsx';
import { MobileSnap } from './MobileSnap.jsx';
import Reveal from './Reveal.jsx';
import SectionArrow from './SectionArrow.jsx';
import SectionHeading from './SectionHeading.jsx';

export const TechStackCard = ({ category }) => {
  return (
    <div className="relative flex h-full flex-col gap-4 overflow-hidden rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-zinc-900 p-6 shadow-sm md:gap-2 md:p-3">
      <div className="flex shrink-0 flex-row items-center gap-4 border-b border-neutral-200 dark:border-white/10 pb-4 md:gap-2.5 md:pb-2">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-zinc-100 md:h-8 md:w-8">
          <span className="material-symbols-outlined text-[24px] md:text-[20px]">
            {category.headerIcon || 'terminal'}
          </span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="text-balance font-sans text-xl font-bold text-neutral-900 dark:text-zinc-100 md:text-sm">
            {category.title}
          </h3>
          <p className="line-clamp-2 font-sans text-xs text-neutral-800 dark:text-zinc-200 md:text-[11px]">
            {category.subtitle}
          </p>
        </div>
      </div>

      <ul className="flex flex-col divide-y divide-neutral-200 dark:divide-white/10">
        {(category.items || []).map((item, index) => (
          <li key={index} className="flex cursor-default items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-neutral-100 dark:hover:bg-white/10 md:gap-2 md:px-1 md:py-1">
            <TechGlyph name={item.icon} className="h-5 w-5 shrink-0 text-neutral-900 dark:text-zinc-100 md:h-4 md:w-4" />
            <span className="font-sans text-sm font-medium text-neutral-900 dark:text-zinc-100 md:text-xs">
              {item.name}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export const techCategories = [
    {
      id: 'frontend',
      title: 'Frontend',
      subtitle: 'Building interfaces & experiences',
      headerIcon: 'layers',
      items: [
        { name: 'React', icon: 'react' },
        { name: 'TypeScript', icon: 'typescript' },
        { name: 'Vue.js', icon: 'vuedotjs' },
        { name: 'Next.js', icon: 'nextdotjs' },
        { name: 'Tailwind CSS', icon: 'tailwindcss' },
        { name: 'Go', icon: 'go' },
      ]
    },
    {
      id: 'frontend-2',
      title: 'Frontend 2',
      subtitle: 'Building interfaces & experiences',
      headerIcon: 'layers',
      items: [
        { name: 'React', icon: 'react' },
        { name: 'TypeScript', icon: 'typescript' },
        { name: 'Vue.js', icon: 'vuedotjs' },
        { name: 'Next.js', icon: 'nextdotjs' },
        { name: 'Tailwind CSS', icon: 'tailwindcss' },
        { name: 'Go', icon: 'go' },
      ]
    },
    {
      id: 'frontend-3',
      title: 'Frontend 3',
      subtitle: 'Building interfaces & experiences',
      headerIcon: 'layers',
      items: [
        { name: 'React', icon: 'react' },
        { name: 'TypeScript', icon: 'typescript' },
        { name: 'Vue.js', icon: 'vuedotjs' },
        { name: 'Next.js', icon: 'nextdotjs' },
        { name: 'Tailwind CSS', icon: 'tailwindcss' },
        { name: 'Go', icon: 'go' },
      ]
    }
  ];

export const Tech = ({ title = 'TechStack', index = '04', categories, arrowLink, reveal = false }) => {
  const Data = techCategories;

  return (
    <section id="tech" className="w-full scroll-mt-20">
      <SectionHeading index={index} eyebrow={title} action={<SectionArrow link={arrowLink} />} />

      <MobileSnap
        items={Array.isArray(categories) && categories.length > 0 ? categories : Data}
        renderItem={(category) => <TechStackCard category={category} />}
      />
      <div className="hidden gap-4 md:grid md:grid-cols-3">
        {(Array.isArray(categories) && categories.length > 0 ? categories : Data).map((category, cardIndex) => (
          reveal ? (
            <Reveal key={category.id || category.title} delay={cardIndex * 120} className="h-full">
              <div className="lift h-full">
                <TechStackCard category={category} />
              </div>
            </Reveal>
          ) : (
            <TechStackCard key={category.id || category.title} category={category} />
          )
        ))}
      </div>
    </section>
  );
};

export default Tech;