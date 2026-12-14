import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import img1 from '../../assets/1395550.png';
import { getPage, listProjects } from '../../cms/api.js';
import { normalizePuckData } from '../../cms/localStore.js';
import { useMediaUrl } from '../../cms/useCms.js';
import { PageMotion } from '../../puck/motion.jsx';
import { MobileSnap } from './MobileSnap.jsx';
import Reveal from './Reveal.jsx';
import SectionArrow from './SectionArrow.jsx';
import SectionHeading, { SectionLink } from './SectionHeading.jsx';
import { TechGlyph } from './techIcons.jsx';
import { ImageZoom } from '../blog/ArticleImage.jsx';

const defaultProject = {
    id: 'streaming-anime',
    badge: 'In Development',
    title: 'Web Streaming Anime',
    description: 'A high-performance anime streaming platform featuring fast video delivery, episode cataloging, and seamless playback powered by caching and object storage.',
    detail: [
        'Platform ini dirancang untuk katalog episode, pemutaran video, dan pengiriman berkas yang tetap cepat saat traffic naik. Ringkasan di kartu hanya menampilkan tujuan produk; di sini dijelaskan alur kerja yang dipakai dari unggah sampai pemutaran.',
        'Backend Go menangani metadata, antrean transcode, dan API katalog. React merender daftar musim, halaman detail, dan player. Redis menahan cache sesi dan daftar populer, PostgreSQL menyimpan judul serta progres tonton, dan MinIO dipakai untuk objek video. Docker merangkai layanan agar lingkungan lokal dan produksi tetap sama.',
        'Fokus rekayasa ada pada lazy catalog, pemutaran yang tidak memuat seluruh daftar episode, dan pemisahan path unggah agar file besar tidak memblokir API. Hasilnya adalah antarmuka yang tetap tenang dibaca, dengan alur tonton yang bisa dilanjutkan tanpa memuat ulang seluruh halaman.',
    ],
    imageUrl: img1,
    detailLabel: 'View Detail',
    detailLink: { target: 'internal', href: '' },
    tags: [
        { name: 'Golang', icon: 'terminal' },
        { name: 'React', icon: 'javascript' },
        { name: 'Tailwind CSS', icon: 'palette' },
        { name: 'Redis', icon: 'memory' },
        { name: 'PostgreSQL', icon: 'database' },
        { name: 'MinIO', icon: 'cloud' },
        { name: 'Docker', icon: 'deployed_code' },
    ]
};

export const ProjectSelect = createContext(null);

export function ProjectSelectProvider({ children }) {
    const [selected, setSelected] = useState(null);
    return (
        <ProjectSelect.Provider value={setSelected}>
            {children}
            <ProjectDetailModal project={selected} onClose={() => setSelected(null)} />
        </ProjectSelect.Provider>
    );
}

export const ProjectCard = ({ project = defaultProject, expanded = false, onSelect }) => {
    const published = useContext(PageMotion);
    const selectFromContext = useContext(ProjectSelect);
    const select = onSelect || (published ? selectFromContext : null);
    const imageSrc = useMediaUrl(project.imageUrl || project.image || '');
    const link = project.detailLink && typeof project.detailLink === 'object'
        ? project.detailLink
        : { target: 'external', href: project.detailUrl || '' };
    const href = String(link.href || '').trim();
    const external = link.target === 'external' || /^https?:/i.test(href);
    const showLink = Boolean(href) && href !== '#' && href !== '#portfolio';
    const tags = project.tags || [];
    const visibleTags = expanded ? tags : tags.slice(0, 5);
    const extraTags = expanded ? 0 : Math.max(tags.length - 5, 0);

    return (
        <article
            onClick={select ? () => select(project) : undefined}
            onKeyDown={select ? (event) => {
              if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                select(project);
              }
            } : undefined}
            role={select ? 'button' : undefined}
            tabIndex={select ? 0 : undefined}
            className={expanded
            ? 'group mx-auto d-flex h-auto w-100 max-w-2xl flex-column overflow-hidden rounded-lg border border-slate-300 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.10)]'
            : `card-surface card-hover group d-flex h-[26.5rem] w-100 flex-shrink-0 flex-column overflow-hidden rounded-lg p-2 outline-none focus-visible-ring-2 focus-visible-ring-neutral-900 md-h-[24.5rem] ${select ? 'cursor-pointer text-start' : ''}`}>
            <div className={expanded
                ? 'position-relative d-flex w-100 align-items-center justify-content-center border-b border-slate-200 bg-slate-50'
                : 'position-relative d-flex h-52 w-100 flex-shrink-0 align-items-center justify-content-center overflow-hidden rounded-lg bg-neutral-100 dark-bg-white/5 md-h-44'}>
                {imageSrc ? (
                    <img
                        src={imageSrc}
                        alt={project.title}
                        className={expanded
                            ? 'h-auto w-100 object-contain'
                            : 'h-100 w-100 object-cover object-top transition-transform duration-700 ease-in-out group-hover-scale-105'}
                        loading="lazy"
                        decoding="async"
                    />
                ) : (
                    <div className="d-flex h-40 w-100 flex-column align-items-center justify-content-center gap-2 bg-neutral-100 dark-bg-white/10 text-neutral-800 dark-text-zinc-200 user-select-none">
                        <div className="d-flex h-12 w-12 align-items-center justify-content-center rounded-lg bg-neutral-100 dark-bg-white/10 text-neutral-900 dark-text-zinc-100">
                            <span className="material-symbols-outlined text-[24px]">image_not_supported</span>
                        </div>
                        <span className="text-xs fw-medium tracking-wide text-neutral-800 dark-text-zinc-200">Gambar tidak ada</span>
                    </div>
                )}

                {project.badge ? (
                    <div className="pe-none position-absolute left-3 top-3 d-flex align-items-center">
                        <span className={expanded
                            ? 'rounded-lg border border-slate-300 bg-white px-3 py-1 text-sm fw-semibold text-slate-900 shadow-sm'
                            : 'rounded-lg bg-white/90 px-3 py-1 text-xs fw-semibold text-neutral-900 shadow-sm backdrop-blur dark-bg-zinc-900/85 dark-text-zinc-100'}>
                            {project.badge}
                        </span>
                    </div>
                ) : null}
            </div>

            <div className={expanded ? 'd-flex flex-column gap-4 p-5' : 'd-flex min-h-0 flex-fill flex-column gap-3 px-3 pb-3 pt-4'}>
                <div className="d-flex min-w-0 flex-column gap-2">
                    <h3 className={expanded
                        ? 'text-balance font-sans text-xl fw-semibold leading-snug text-slate-950'
                        : 'line-clamp-2 min-h-[2.1rem] text-balance font-sans text-lg fw-bold leading-snug tracking-tight text-neutral-950 dark-text-zinc-50'}>
                        {project.title}
                    </h3>
                    <p className={expanded
                        ? 'font-sans text-sm fw-semibold leading-relaxed text-slate-800'
                        : 'line-clamp-2 min-h-[2.85rem] font-sans text-sm leading-relaxed text-neutral-600 dark-text-zinc-400'}>
                        {project.description}
                    </p>
                </div>

                <div className={expanded ? 'd-flex flex-wrap gap-1.5' : 'mt-auto d-flex min-h-7 flex-wrap content-start gap-1.5 pt-1'}>
                    {visibleTags.map((tag, index) => (
                        <span
                            key={index}
                            className={expanded
                                ? 'd-flex align-items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs fw-semibold text-slate-900'
                                : 'd-flex align-items-center gap-1 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-[11px] fw-medium text-neutral-700 dark-border-white/10 dark-bg-white/5 dark-text-zinc-300'}
                        >
                            <TechGlyph name={tag.icon} className="h-3.5 w-3.5 flex-shrink-0 text-neutral-900 dark-text-zinc-100 text-[13px]" />
                            <span>{tag.name}</span>
                        </span>
                    ))}
                    {extraTags ? (
                        <span className="d-flex align-items-center rounded-lg bg-neutral-900 dark-bg-zinc-100 px-2.5 py-1 text-[11px] fw-semibold text-white dark-text-zinc-950">
                            +{extraTags}
                        </span>
                    ) : null}
                </div>

                {showLink && !select ? (
                    <div className={expanded ? 'border-t border-slate-300 pt-4' : 'border-t border-neutral-200/80 pt-3'}>
                        <a
                            href={href}
                            target={external ? '_blank' : undefined}
                            rel={external ? 'noreferrer' : undefined}
                            className={expanded
                                ? 'group/link d-inline-flex w-100 align-items-center justify-content-between text-sm fw-semibold text-slate-950 transition-colors hover-text-slate-600'
                                : 'group/link d-inline-flex w-100 align-items-center justify-content-between text-sm fw-semibold text-neutral-900 transition-colors hover-text-neutral-600'}
                        >
                            <span>{project.detailLabel || 'View Detail'}</span>
                            <span className="material-symbols-outlined text-[18px] text-neutral-800 dark-text-zinc-200 transition-transform group-hover/link:translate-x-1">arrow_forward</span>
                        </a>
                    </div>
                ) : null}
            </div>
        </article>
    );
};

export function cardFromProject(project) {
    return {
        id: project.slug || project.id,
        badge: project.badge,
        category: project.category || project.badge || 'Web',
        title: project.title,
        description: project.description,
        detail: project.detail || [],
        imageUrl: project.imageUrl,
        detailLabel: project.detailLabel,
        detailLink: project.detailLink,
        tags: project.tags || [],
    };
}

export function cardFromPuckItem(item) {
    const props = item?.props || {};
    if (item?.type && item.type !== 'KartuProyek') return null;
    const title = String(props.title || '').trim();
    if (!title) return null;
    const name = props.category || props.badge || 'Web';
    return {
        id: props.id || title,
        title,
        category: name,
        badge: props.badge || name,
        description: props.description || '',
        detail: Array.isArray(props.detail)
            ? props.detail.map((entry) => entry?.item || entry)
            : String(props.detail || '').split(/\n{2,}/).map((part) => part.trim()).filter(Boolean),
        imageUrl: props.imageUrl || props.image || props.cover || '',
        detailLabel: props.detailLabel,
        detailLink: props.detailLink,
        tags: props.tags || [],
    };
}

export function catalogCardsFromPuck(data) {
    const zones = data?.zones || {};
    const catalogs = (data?.content || []).filter((block) => block?.type === 'BingkaiKatalog');
    const fromZone = (id) => (zones[`${id}:kartu`] || []).map(cardFromPuckItem).filter(Boolean);
    if (catalogs.length) {
        return catalogs.flatMap((block) => fromZone(block.props?.id));
    }
    return Object.entries(zones)
        .filter(([key]) => key.endsWith(':kartu'))
        .flatMap(([, items]) => (items || []).map(cardFromPuckItem).filter(Boolean));
}

export function usePortfolioCards() {
    const [projects, setProjects] = useState(defaultProjects);

    useEffect(() => {
        let stop = false;
        listProjects()
            .then((rows) => {
                const cards = rows.filter((row) => row.status === 'PUBLISHED').map(cardFromProject);
                if (!stop && cards.length) setProjects(cards);
            })
            .catch(() => {});
        return () => {
            stop = true;
        };
    }, []);

    return projects;
}

export function usePublishedPortfolioCards() {
    const fromApi = usePortfolioCards();
    const [fromPage, setFromPage] = useState(null);

    useEffect(() => {
        let stop = false;
        getPage('portofolio')
            .then((row) => {
                if (stop || row?.status !== 'PUBLISHED') return;
                const cards = catalogCardsFromPuck(normalizePuckData(row.puck_data, row.title));
                if (cards.length) setFromPage(cards);
            })
            .catch(() => {});
        return () => {
            stop = true;
        };
    }, []);

    return fromPage || fromApi;
}

const fallbackProjects = [
    {
        id: 'streaming-anime',
        title: 'Web Streaming Anime',
        category: 'Web',
        description: 'A high-performance anime streaming platform featuring fast video delivery, episode cataloging, and seamless playback.',
    },
    {
        id: 'catalog-app',
        title: 'Anime Catalog App',
        category: 'Mobile',
        description: 'A mobile catalog for tracking seasons, watch progress, and episode reminders on a small screen.',
        detail: [
            'Aplikasi katalog ini dibuat untuk layar kecil: musim, progres tonton, dan pengingat episode harus tetap mudah dijangkau ibu jari. Kartu di beranda hanya menampilkan ringkasan; detail di sini menjelaskan keputusan tata letak dan data.',
            'Daftar musim memakai scroll vertikal yang pendek, kartu judul menahan tinggi tetap, dan progres disimpan per episode agar pengguna bisa lanjut tanpa mencari ulang. Pengingat disusun dari jadwal rilis, bukan dari notifikasi yang membanjiri layar.',
            'Tujuan utamanya adalah katalog yang tetap tenang dipakai setiap hari, dengan hierarki judul, musim, dan status tonton yang tidak saling berebut ruang.',
        ],
    },
    {
        id: 'interface-kit',
        title: 'Interface Kit',
        category: 'Design',
        description: 'A set of quiet interface patterns for cards, navigation, and forms that stay readable for a long time.',
        detail: [
            'Kit ini merangkum pola kartu, navigasi, dan form yang dipakai berulang di situs. Setiap pola diuji agar tetap terbaca dalam sesi yang panjang, bukan hanya terlihat rapi di mockup.',
            'Kartu memakai tinggi tetap di desktop, form memakai label kapital kecil, dan navigasi menjaga kontras netral. Jarak, radius, dan ketebalan garis diseragamkan supaya halaman baru tidak terasa seperti produk lain.',
            'Hasilnya adalah sistem visual yang bisa dipinjam ke halaman About, Contact, dan daftar proyek tanpa menulis ulang aturan spacing setiap kali.',
        ],
    },
    {
        id: 'hris-dashboard',
        title: 'HRIS Dashboard',
        category: 'Web',
        description: 'An administration dashboard that follows an employee record from prototype through daily use.',
        detail: [
            'Dashboard HRIS menelusuri satu rekam karyawan dari prototipe Figma sampai pemakaian harian. Alur meliputi data diri, status kepegawaian, dan langkah administrasi yang biasanya terpecah di banyak berkas.',
            'Antarmuka memisahkan daftar, detail, dan aksi agar petugas tidak kehilangan konteks saat berpindah tab. Validasi form mengikuti aturan bisnis, sementara tabel memakai filter yang tetap terlihat di layar lebar.',
            'Pekerjaan ini menekankan kolaborasi dengan tim produk: prototipe diubah menjadi alur yang benar-benar dipakai, bukan hanya tampilan yang mirip desain.',
        ],
    },
    {
        id: 'reading-companion',
        title: 'Reading Companion',
        category: 'Mobile',
        description: 'A reading companion that keeps chapters, notes, and progress close to the thumb.',
        detail: [
            'Aplikasi ini menyimpan bab, catatan, dan progres baca dalam satu jangkauan ibu jari. Daftar bab tidak menumpuk, catatan menempel pada posisi baca, dan progres tetap ada saat aplikasi dibuka kembali.',
            'Tata letak mobile memprioritaskan teks yang nyaman dibaca lama: spasi baris longgar, kontras netral, dan kontrol yang tidak menutupi halaman. Sinkronisasi progres dirancang sederhana agar tidak mengganggu sesi baca.',
            'Fokusnya adalah teman baca harian, bukan fitur sosial. Setiap layar menjawab satu pertanyaan: di mana saya berhenti, apa yang saya tandai, dan bab apa berikutnya.',
        ],
    },
    {
        id: 'brand-guidelines',
        title: 'Brand Guidelines',
        category: 'Design',
        description: 'A compact brand guide covering type, spacing, and the neutral palette used across the site.',
        detail: [
            'Panduan merek ini merangkum tipografi, spasi, dan palet netral yang dipakai di seluruh situs. Isinya ringkas agar desainer dan pengembang bisa merujuk tanpa membuka dokumen yang panjang.',
            'Huruf, ukuran heading, dan jarak antar blok dijelaskan bersama contoh kartu dan tombol. Palet menghindari warna yang terlalu ramai supaya konten tetap menjadi pusat perhatian.',
            'Dokumen ini menjadi acuan saat menambah halaman baru, sehingga About, Contact, dan daftar proyek tetap terasa satu keluarga visual.',
        ],
    },
];

export const defaultProjects = fallbackProjects.map((item) => ({
    ...defaultProject,
    ...item,
    badge: item.category,
}));

function ProjectDetailImage({ imageUrl, caption, alt, onZoom }) {
    const src = useMediaUrl(imageUrl || '');
    if (!src) return null;
    const label = caption || alt;
    return (
        <figure className="m-0 overflow-hidden rounded-lg border border-neutral-200 dark-border-white/10 bg-neutral-50 dark-bg-white/5">
            <button
                type="button"
                onClick={() => onZoom?.({ src, alt: label })}
                aria-label={`Perbesar ${label}`}
                className="cursor-pointer d-block w-100 border-0 bg-transparent p-0"
            >
                <img src={src} alt={label} className="h-auto w-100 object-contain" loading="lazy" />
            </button>
            {caption ? (
                <figcaption className="px-3 py-2 text-xs text-neutral-600 dark-text-zinc-400">
                    {caption}
                </figcaption>
            ) : null}
        </figure>
    );
}

export function ProjectDetailModal({ project, onClose }) {
    const [shown, setShown] = useState(project);
    const [visible, setVisible] = useState(false);
    const [zoomImage, setZoomImage] = useState(null);
    const imageSrc = useMediaUrl(shown?.imageUrl || '');
    const onCloseRef = useRef(onClose);
    onCloseRef.current = onClose;

    const isOpen = Boolean(project);
    useEffect(() => {
        if (!isOpen) return undefined;
        let closedByPop = false;
        let pushed = false;
        if (!window.history.state?.__projectDetailModal) {
            window.history.pushState({ ...(window.history.state || {}), __projectDetailModal: true }, '', window.location.href);
            pushed = true;
        }
        const onPop = (event) => {
            if (!event.state?.__projectDetailModal && !event.state?.__imageZoomModal) {
                closedByPop = true;
                setZoomImage(null);
                onCloseRef.current();
            }
        };
        window.addEventListener('popstate', onPop);
        return () => {
            window.removeEventListener('popstate', onPop);
            if (pushed && !closedByPop && window.history.state?.__projectDetailModal) {
                window.history.back();
            }
        };
    }, [isOpen]);

    useEffect(() => {
        if (project) {
            setShown(project);
            const frame = window.requestAnimationFrame(() => setVisible(true));
            return () => window.cancelAnimationFrame(frame);
        }
        setVisible(false);
        setZoomImage(null);
        const timer = window.setTimeout(() => setShown(null), 140);
        return () => window.clearTimeout(timer);
    }, [project]);

    useEffect(() => {
        if (!shown) return undefined;
        const previousBodyOverflow = document.body.style.overflow;
        const previousHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';
        const onKey = (event) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = previousBodyOverflow;
            document.documentElement.style.overflow = previousHtmlOverflow;
            window.removeEventListener('keydown', onKey);
        };
    }, [shown, onClose]);

    if (!shown) return null;
    const items = detailItems(shown);
    const category = shown.category || shown.badge || 'Web';

    return createPortal(
        <div className="position-fixed inset-0 z-[200] d-flex align-items-center justify-content-center p-3 sm-p-6">
            <button type="button" aria-label="Tutup detail" className={`cursor-pointer position-absolute inset-0 bg-neutral-950/40 transition-opacity duration-150 ease-out motion-reduce-transition-none ${visible ? 'opacity-100' : 'opacity-0'}`} onClick={onClose} />
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="project-title"
                className={`project-detail-dialog position-relative z-10 d-flex w-100 flex-column overflow-hidden rounded-lg border border-neutral-300 bg-white shadow-xl transition-[opacity,transform] duration-150 ease-out motion-reduce-transition-none dark-border-white/15 dark-bg-zinc-900 ${visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup"
                    className="cursor-pointer position-absolute right-4 top-4 z-20 d-flex h-10 w-10 align-items-center justify-content-center rounded-lg border border-neutral-200 dark-border-white/10 bg-white dark-bg-zinc-900 text-neutral-900 dark-text-zinc-100 shadow-sm"
                >
                    <span className="material-symbols-outlined text-[22px]">close</span>
                </button>
                <div className="project-detail-scroll min-h-0 flex-fill overflow-y-auto overscroll-contain">
                    {imageSrc ? (
                        <img src={imageSrc} alt={shown.title} className="h-64 w-100 object-cover object-top md-h-80" />
                    ) : null}
                    <div className="mx-auto d-flex w-100 max-w-3xl flex-column gap-5 px-6 py-6 md-gap-6 md-px-10 md-py-8">
                            <div className="d-flex align-items-start justify-content-between gap-4">
                                <h2 id="project-title" className="min-w-0 text-2xl fw-bold tracking-tight text-neutral-950 dark-text-zinc-50 md-text-4xl">{shown.title}</h2>
                                <span className="mt-1 flex-shrink-0 rounded-lg border border-neutral-200 dark-border-white/10 bg-neutral-100 dark-bg-white/10 px-3 py-1 text-xs fw-semibold text-neutral-900 dark-text-zinc-100">
                                    {category}
                                </span>
                            </div>
                            {shown.tags?.length ? (
                                <ul className="d-flex flex-wrap gap-1.5">
                                    {shown.tags.map((tag) => (
                                        <li key={tag.name} className="d-inline-flex align-items-center gap-1 rounded-lg border border-neutral-200 dark-border-white/10 bg-neutral-100 dark-bg-white/10 px-2.5 py-1 text-xs fw-medium text-neutral-900 dark-text-zinc-100">
                                            <TechGlyph name={tag.icon} className="h-3.5 w-3.5 flex-shrink-0 text-[13px]" />
                                            {tag.name}
                                        </li>
                                    ))}
                                </ul>
                            ) : null}
                            {items.length ? (
                                <div className="d-flex flex-column gap-4">
                                    {items.map((item, idx) => {
                                        if (typeof item === 'string') {
                                            return <p key={idx} className="text-justify text-sm leading-relaxed text-neutral-800 dark-text-zinc-200 md-text-base">{item}</p>;
                                        }
                                        if (item?.type === 'image') {
                                            return <ProjectDetailImage key={idx} imageUrl={item.imageUrl} caption={item.caption} alt={shown.title} onZoom={setZoomImage} />;
                                        }
                                        if (item?.type === 'link') {
                                            const url = String(item.linkUrl || '').trim();
                                            if (!url) return null;
                                            const external = /^https?:\/\//i.test(url);
                                            return (
                                                <div key={idx} className="d-flex">
                                                    <a
                                                        href={url}
                                                        target={external ? '_blank' : undefined}
                                                        rel={external ? 'noreferrer' : undefined}
                                                        className="d-inline-flex align-items-center gap-2 rounded-lg border border-neutral-300 dark-border-white/15 bg-neutral-100 dark-bg-white/10 px-4 py-2 text-sm fw-semibold text-neutral-900 dark-text-zinc-100 transition-colors hover-bg-neutral-200 dark-hover-bg-white/15"
                                                    >
                                                        <span>{item.linkLabel || 'Tekan ini'}</span>
                                                        <span className="material-symbols-outlined text-[16px]">
                                                            {external ? 'open_in_new' : 'arrow_forward'}
                                                        </span>
                                                    </a>
                                                </div>
                                            );
                                        }
                                        return item?.text ? (
                                            <p key={idx} className="text-justify text-sm leading-relaxed text-neutral-800 dark-text-zinc-200 md-text-base">{item.text}</p>
                                        ) : null;
                                    })}
                                </div>
                            ) : null}
                        </div>
                </div>
            </div>
            {zoomImage ? (
                <ImageZoom
                    src={zoomImage.src}
                    alt={zoomImage.alt}
                    mobileOnly={false}
                    zIndex={250}
                    onClose={() => setZoomImage(null)}
                />
            ) : null}
        </div>,
        document.body,
    );
}

function detailItems(project) {
    if (Array.isArray(project.detail) && project.detail.length) return project.detail;
    if (typeof project.detail === 'string' && project.detail.trim()) {
        return project.detail.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
    }
    return [];
}

export const Portfolio = ({ title = 'Portfolio', index = '03', projects, arrowLink, reveal = false }) => {
    const published = useContext(PageMotion);
    const loaded = usePublishedPortfolioCards();
    const items = (projects || loaded).slice(0, 3);
    const [selected, setSelected] = useState(null);
    const pick = published ? setSelected : undefined;
    return (
        <section id="portfolio" className="w-100 scroll-mt-20">
            <SectionHeading
                index={index}
                eyebrow={title}
                action={arrowLink?.enabled ? <SectionArrow link={arrowLink} /> : <SectionLink href="/portofolio">Lihat semua</SectionLink>}
            />

            <MobileSnap
                items={items}
                renderItem={(project) => <ProjectCard project={project} onSelect={pick} />}
            />
            <div className="d-none align-items-stretch gap-6 d-md-grid md-grid-cols-3">
                {items.map((proj, cardIndex) => (
                    reveal ? (
                        <Reveal key={proj.id} delay={cardIndex * 120} className="h-100">
                            <div className="lift h-100">
                                <ProjectCard project={proj} onSelect={pick} />
                            </div>
                        </Reveal>
                    ) : (
                        <ProjectCard key={proj.id} project={proj} onSelect={pick} />
                    )
                ))}
            </div>
            {published ? <ProjectDetailModal project={selected} onClose={() => setSelected(null)} /> : null}
        </section>
    );
};

export default Portfolio;
