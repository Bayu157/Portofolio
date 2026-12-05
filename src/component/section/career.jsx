import { useEffect, useRef, useState } from 'react';
import { registerOverlayPortal } from '@puckeditor/core';
import un from '../../assets/1.webp';
import sma from '../../assets/images.png';
import smp from '../../assets/smp12.jpg';
import { useMediaUrl } from '../../cms/useCms.js';
import SectionArrow from './SectionArrow.jsx';
import SectionHeading from './SectionHeading.jsx';

export function explanationLines(points, legacy) {
  const fromList = Array.isArray(points)
    ? points.map((item) => String(typeof item === 'string' ? item : item?.text || '').trim()).filter(Boolean)
    : [];
  if (fromList.length) return fromList;
  return String(legacy || '')
    .split('\n')
    .map((line) => line.replace(/^[-•]\s*/, '').trim())
    .filter(Boolean);
}

export function PointList({ points }) {
  if (!points.length) return null;
  return (
    <ul className="mt-3 list-disc space-y-1.5 pl-6 md-pl-10 text-sm leading-relaxed text-neutral-700 marker-text-neutral-400 dark-text-zinc-300 dark-marker-text-zinc-500">
      {points.map((point) => (
        <li key={point} className="pl-1 text-justify">{point}</li>
      ))}
    </ul>
  );
}

const Card = ({ data, accordion = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef(null);
  const logo = useMediaUrl(data.logoUrl);
  const points = explanationLines(data.points, data.description);
  const details = <PointList points={points} />;
  useEffect(() => {
    if (!accordion || !rootRef.current) return undefined;
    return registerOverlayPortal(rootRef.current);
  }, [accordion]);
  const toggle = () => setIsOpen((open) => !open);

  const body = (
    <>
      <div className="d-flex h-10 w-10 flex-shrink-0 align-items-center justify-content-center overflow-hidden rounded-lg border border-neutral-200 dark-border-white/10 bg-neutral-100 dark-bg-white/10">
        {logo ? (
          <img
            src={logo}
            alt={`${data.company} logo`}
            className="h-100 w-100 object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <svg className="h-5 w-5 text-neutral-900 dark-text-zinc-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
          </svg>
        )}
      </div>

      <div className="d-flex min-w-0 flex-fill align-items-center justify-content-between gap-2">
        <div className="min-w-0 flex-fill">
          <div className="d-flex min-w-0 align-items-center gap-1">
            <h3 className="text-truncate text-[13px] fw-semibold leading-tight text-neutral-900 dark-text-zinc-100">{data.company}</h3>
            {data.websiteUrl ? (
              <a
                href={data.websiteUrl}
                onClick={(event) => event.stopPropagation()}
                target="_blank"
                rel="noreferrer"
                className="flex-shrink-0 text-neutral-800 dark-text-zinc-200 hover-text-neutral-950 dark-hover-text-white"
                aria-label={`Situs ${data.company}`}
              >
                <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <circle cx="12" cy="12" r="9" strokeWidth="2" />
                  <path strokeLinecap="round" strokeWidth="2" d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" />
                </svg>
              </a>
            ) : null}
          </div>
          {data.role || data.period || data.location ? (
            <div className="mt-0.5 d-flex min-w-0 align-items-center gap-2 overflow-hidden text-[11px] fw-medium text-neutral-700 dark-text-zinc-300">
              {data.role ? <span className="flex-shrink-0">{data.role}</span> : null}
              {data.period ? (
                <span className="d-inline-flex min-w-0 align-items-center gap-0.5 text-truncate">
                  <span className="material-symbols-outlined text-[12px]">calendar_month</span>
                  <span className="text-truncate">{data.period}</span>
                </span>
              ) : null}
              {data.location ? (
                <span className="d-inline-flex min-w-0 align-items-center gap-0.5 text-truncate">
                  <span className="material-symbols-outlined text-[12px]">location_on</span>
                  <span className="text-truncate">{data.location}</span>
                </span>
              ) : null}
            </div>
          ) : null}
          {!accordion ? details : null}
        </div>
        {accordion ? (
          <span className="d-flex h-7 w-7 flex-shrink-0 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 bg-white dark-bg-zinc-900 text-neutral-800 dark-text-zinc-200">
            <svg
              className={`h-3.5 w-3.5 ${isOpen ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        ) : null}
      </div>
    </>
  );

  return (
    <article ref={rootRef}>
      {accordion ? (
        <div
          role="button"
          tabIndex={0}
          aria-expanded={isOpen}
          onClick={toggle}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' && event.key !== ' ') return;
            event.preventDefault();
            toggle();
          }}
          className="d-flex w-100 cursor-pointer touch-manipulation align-items-center gap-3 bg-transparent p-0 text-start font-inherit"
        >
          {body}
        </div>
      ) : (
        <div className="d-flex gap-4">{body}</div>
      )}
      {accordion && isOpen ? details : null}
    </article>
  );
};

const EducationCard = ({ data }) => {
  const logo = useMediaUrl(data.logoUrl);

  return (
    <article className="d-flex gap-4">
      <div className="mt-1 d-flex h-12 w-12 flex-shrink-0 align-items-center justify-content-center overflow-hidden rounded-lg border border-neutral-200 dark-border-white/10 bg-neutral-100 dark-bg-white/10">
        {logo ? (
          <img
            src={logo}
            alt={`${data.company} logo`}
            className="w-100 h-100 object-cover"
            loading="lazy"
            decoding="async"
          />
        ) : (
          <svg className="w-6 h-6 text-neutral-900 dark-text-zinc-100" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
          </svg>
        )}
      </div>

      <div className="flex-fill">
        <div className="d-flex align-items-center gap-1.5 mb-0.5 justify-content-between">
          <div className="d-flex align-items-center gap-1.5">
            <h3 className="text-neutral-900 dark-text-zinc-100 fw-semibold text-md group-hover-text-neutral-950 transition-colors">
              {data.company}
            </h3>
          </div>
        </div>

        <div className="text-neutral-900 dark-text-zinc-100 text-sm mb-0.5">{data.period}</div>

      </div>
    </article>
  );
};

export const educationData = [
  {
    id: 'edu-smp',
    company: 'SMP Negeri 1 Surabaya',
    period: '2016 - 2019',
    logoUrl: smp,
  },
  {
    id: 'edu-smk',
    company: 'SMK Negeri 1 Surabaya',
    period: '2019 - 2022',
    logoUrl: sma,
  },
  {
    id: 'edu-univ',
    company: 'Universitas Pembangunan Nasional "Veteran" Jawa Timur',
    period: '2022 - Present',
    logoUrl: un,
  },
];

export const Education = ({ data }) => {
  if (data && !Array.isArray(data)) {
    return <EducationCard data={data} />;
  }

  const list = Array.isArray(data) ? data : educationData;
  if (list.length === 0) return null;

  return (
    <section>
      <div className="d-flex flex-column divide-y divide-neutral-200 dark-divide-white/10">
        {list.map((item, itemIndex) => (
          <div key={item.id || itemIndex} className="py-5 first-pt-0 last-pb-0">
            <EducationCard data={item} />
          </div>
        ))}
      </div>
    </section>
  );
};

const Experience = ({ title = 'Experience', heading = 'Tempat saya bertumbuh', items, arrowLink }) => {
  const Data = experienceData;

  return (
    <section id="experience" className="scroll-mt-20">
      <SectionHeading eyebrow={title} title={heading} action={<SectionArrow link={arrowLink} />} />

      <div className="d-flex flex-column gap-4">
        {(Array.isArray(items) && items.length > 0 ? items : Data).map((exp, itemIndex) => (
          <div key={exp.id || itemIndex} className="card-surface rounded-lg p-5 md-p-6">
            <Card data={exp} accordion />
          </div>
        ))}
      </div>
    </section>
  );
};

export function TimelineCard({ data, accordion = false }) {
  return <Card data={data} accordion={accordion} />;
}

const experienceTemplate = {
  logoUrl: un,
  company: 'Direktorat Teknologi Informasi UNAND',
  role: 'Intern Web Dev',
  period: 'April 2026 - Present',
  description: 'Developed an integrated HRIS system, from Figma prototyping and database design to full implementation, effectively optimizing HR administration workflows through collaborative development.',
};

export const experienceData = [{ ...experienceTemplate, id: 'exp-1' }];

export default Experience;