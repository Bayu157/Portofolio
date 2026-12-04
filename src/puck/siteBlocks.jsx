import { ContactCta } from '../App.jsx';
import BottomNav from '../component/layout/BottomNav.jsx';
import NotFoundPage from '../component/page/NotFoundPage.jsx';
import GalleryCarousel from '../component/section/Carousel.jsx';
import { Motion } from './motion.jsx';
import { defaultProjects } from '../component/section/portofolio.jsx';
import { educationData, experienceData } from '../component/section/career.jsx';
import { techCategories } from '../component/section/techStack.jsx';
import { AboutContent } from '../pages/AboutPage.jsx';
import { PortfolioCatalog } from '../pages/PortfolioPage.jsx';
import ImageField from './ImageField.jsx';

const imageField = {
  type: 'custom',
  label: 'Gambar',
  render: ({ value, onChange }) => <ImageField value={value || ''} onChange={onChange} />,
};

const aboutCopy = [
  'I am a passionate Software Engineer dedicated to transforming complex challenges into efficient, modern, and user-centric web experiences. I focus on building clean, well-architected solutions that blend robust backend logic with intuitive frontend design.',
  'Driven by curiosity, I continuously expand my technical skillset across modern frameworks, cloud technologies, and distributed systems to build high-performance software.',
];

const achievements = [
  { icon: 'hub', title: 'HRIS terintegrasi', detail: 'Membangun alur administrasi SDM dari prototipe sampai implementasi.' },
  { icon: 'dashboard_customize', title: 'Antarmuka yang konsisten', detail: 'Menyatukan kartu, navigasi, dan tipografi agar tetap nyaman dibaca.' },
  { icon: 'groups', title: 'Kolaborasi lintas peran', detail: 'Bekerja bersama desain dan tim produk tanpa kehilangan kualitas kode.' },
];

const skillFields = {
  type: 'array',
  label: 'Skills',
  arrayFields: {
    title: { type: 'text', label: 'Judul' },
    subtitle: { type: 'text', label: 'Subjudul' },
    headerIcon: { type: 'text', label: 'Ikon' },
    items: {
      type: 'array',
      label: 'Item',
      arrayFields: {
        name: { type: 'text', label: 'Nama' },
        icon: { type: 'text', label: 'Ikon' },
      },
      defaultItemProps: { name: 'React', icon: 'javascript' },
      getItemSummary: (item) => item.name || 'Item',
    },
  },
  defaultItemProps: {
    title: 'Kategori',
    subtitle: 'Deskripsi singkat',
    headerIcon: 'terminal',
    items: [],
  },
  getItemSummary: (item) => item.title || 'Kategori',
};

export const siteComponentNames = ['Galeri', 'AjakanKontak', 'Tentang', 'KatalogPortfolio', 'MenuBawah', 'TidakDitemukan'];

export const siteComponents = {
  Galeri: {
    label: 'Galeri',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
    },
    defaultProps: { index: '01', title: 'Gallery' },
    render: ({ index, title }) => (
      <Motion>
        <GalleryCarousel index={index} title={title} />
      </Motion>
    ),
  },
  AjakanKontak: {
    label: 'Ajakan kontak',
    fields: {},
    defaultProps: {},
    render: () => <ContactCta />,
  },
  Tentang: {
    label: 'About',
    fields: {
      paragraphs: {
        type: 'array',
        label: 'Tentang saya',
        arrayFields: { text: { type: 'textarea', label: 'Paragraf' } },
        defaultItemProps: { text: 'Paragraf baru.' },
        getItemSummary: (item) => item.text || 'Paragraf',
      },
      skills: skillFields,
      education: {
        type: 'array',
        label: 'Tab Education',
        arrayFields: {
          company: { type: 'text', label: 'Nama' },
          period: { type: 'text', label: 'Periode' },
          logoUrl: imageField,
        },
        defaultItemProps: { company: 'Nama sekolah', period: '2020 - 2024', logoUrl: '' },
        getItemSummary: (item) => item.company || 'Sekolah',
      },
      experience: {
        type: 'array',
        label: 'Tab Experience',
        arrayFields: {
          company: { type: 'text', label: 'Instansi' },
          role: { type: 'text', label: 'Peran' },
          period: { type: 'text', label: 'Periode' },
          description: { type: 'textarea', label: 'Deskripsi' },
          logoUrl: imageField,
        },
        defaultItemProps: { company: 'Instansi', role: 'Peran', period: '2024 - Present', description: '', logoUrl: '' },
        getItemSummary: (item) => item.company || 'Pengalaman',
      },
      achievements: {
        type: 'array',
        label: 'Tab Achievements',
        arrayFields: {
          icon: { type: 'text', label: 'Ikon' },
          title: { type: 'text', label: 'Judul' },
          detail: { type: 'textarea', label: 'Detail' },
        },
        defaultItemProps: { icon: 'workspace_premium', title: 'Pencapaian', detail: '' },
        getItemSummary: (item) => item.title || 'Pencapaian',
      },
    },
    defaultProps: {
      paragraphs: aboutCopy.map((text) => ({ text })),
      skills: techCategories,
      education: educationData,
      experience: experienceData,
      achievements,
    },
    render: ({ paragraphs, skills, education, experience, achievements: awards }) => (
      <AboutContent
        paragraphs={(paragraphs || []).map((item) => item.text).filter(Boolean)}
        skills={skills}
        education={education}
        experience={experience}
        achievements={awards}
      />
    ),
  },
  KatalogPortfolio: {
    label: 'Katalog portfolio',
    fields: {
      projects: {
        type: 'array',
        label: 'Kartu',
        arrayFields: {
          title: { type: 'text', label: 'Judul' },
          category: { type: 'text', label: 'Kategori' },
          badge: { type: 'text', label: 'Lencana' },
          description: { type: 'textarea', label: 'Ringkasan' },
          detail: { type: 'textarea', label: 'Detail (pisahkan paragraf dengan baris kosong)' },
          imageUrl: imageField,
          tags: {
            type: 'array',
            label: 'Tag',
            arrayFields: {
              name: { type: 'text', label: 'Nama' },
              icon: { type: 'text', label: 'Ikon' },
            },
            defaultItemProps: { name: 'React', icon: 'javascript' },
            getItemSummary: (item) => item.name || 'Tag',
          },
        },
        defaultItemProps: {
          title: 'Proyek baru',
          category: 'Web',
          badge: 'Web',
          description: 'Ringkasan singkat proyek.',
          detail: '',
          imageUrl: '',
          tags: [],
        },
        getItemSummary: (item) => item.title || 'Kartu',
      },
    },
    defaultProps: {
      projects: defaultProjects.map((project) => ({
        ...project,
        detail: Array.isArray(project.detail) ? project.detail.join('\n\n') : '',
      })),
    },
    render: ({ projects }) => (
      <PortfolioCatalog
        projects={(projects || []).map((project, index) => ({
          ...project,
          id: project.id || `kartu-${index}`,
          badge: project.badge || project.category || 'Web',
          detail: typeof project.detail === 'string'
            ? project.detail.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean)
            : project.detail,
        }))}
      />
    ),
  },
  MenuBawah: {
    label: 'Menu bawah',
    fields: {},
    defaultProps: {},
    render: () => <BottomNav />,
  },
  TidakDitemukan: {
    label: 'Halaman kosong',
    fields: {
      variant: {
        type: 'select',
        label: 'Jenis',
        options: [
          { label: 'Kosong', value: 'empty' },
          { label: 'Kesalahan', value: 'error' },
        ],
      },
      message: { type: 'text', label: 'Pesan' },
      actionLabel: { type: 'text', label: 'Teks tombol' },
      actionHref: { type: 'text', label: 'Tautan tombol' },
    },
    defaultProps: {
      variant: 'empty',
      message: '',
      actionLabel: 'Kembali',
      actionHref: '/',
    },
    render: (props) => <NotFoundPage {...props} />,
  },
};
