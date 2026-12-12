import { useEffect, useState } from 'react';
import ImageField from './ImageField.jsx';
import Header from '../component/layout/header.jsx';
import Footer from '../component/layout/footer.jsx';
import HeroSection, { SOCIAL_ICON_OPTIONS, SocialGlyph } from '../component/layout/Hero.jsx';
import About from '../component/section/about.jsx';
import Experience, { Education } from '../component/section/career.jsx';
import Portfolio from '../component/section/portofolio.jsx';
import Tech, { techCategories } from '../component/section/techStack.jsx';
import { techIconOptions } from '../component/section/techIcons.jsx';
import { defaultProjects } from '../component/section/portofolio.jsx';
import Contact, { contactInfo } from '../component/section/contact.jsx';
import { Motion } from './motion.jsx';
import DevNotice from '../component/section/DevNotice.jsx';
import { listPages } from '../cms/api.js';
import { cmsPagePath } from '../cms/navigation.js';
import { CmsPagePickerModal, LinkKindToggle, PageSelectButton } from '../component/admin/navigasi/CmsPagePicker.jsx';
import heroPhoto from '../assets/404.jpg';
import schoolSmp from '../assets/smp12.jpg';
import schoolSmk from '../assets/images.png';
import schoolUniv from '../assets/1.webp';

const imageField = {
  type: 'custom',
  label: 'Gambar',
  render: ({ value, onChange }) => <ImageField value={value || ''} onChange={onChange} />,
};

function Dark({ children }) {
  return children;
}

function SocialIconField({ value, onChange }) {
  return (
    <div className="d-flex flex-wrap gap-1.5">
      {SOCIAL_ICON_OPTIONS.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            title={option.label}
            onClick={() => onChange(option.value)}
            className={`cursor-pointer d-flex h-9 w-9 align-items-center justify-content-center rounded-lg border ${active ? 'border-blue-600 bg-blue-50 text-blue-800' : 'border-slate-200 bg-white text-slate-700 hover-bg-slate-50'
              }`}
          >
            <SocialGlyph name={option.value} />
          </button>
        );
      })}
    </div>
  );
}

const socialIconField = {
  type: 'custom',
  label: 'Ikon',
  render: ({ value, onChange }) => <SocialIconField value={value || 'website'} onChange={onChange} />,
};

function ButtonLinkField({ value, onChange }) {
  const [pages, setPages] = useState([]);
  useEffect(() => {
    let stop = false;
    listPages().then((rows) => {
      if (!stop) setPages(rows);
    }).catch(() => {
      if (!stop) setPages([]);
    });
    return () => {
      stop = true;
    };
  }, []);
  const current = {
    target: value?.target === 'external' ? 'external' : 'internal',
    href: value?.href || '',
  };
  const [open, setOpen] = useState(false);
  const selected = pages.find((page) => cmsPagePath(page.slug) === current.href);

  return (
    <div className="d-flex flex-column gap-2">
      <LinkKindToggle
        value={current.target}
        onChange={(target) => onChange({
          target,
          href: target === current.target ? current.href : '',
        })}
      />
      {current.target === 'internal' ? (
        <>
          <PageSelectButton
            page={selected}
            href={current.href}
            placeholder="Pilih halaman situs..."
            onClick={() => setOpen(true)}
          />
          <CmsPagePickerModal
            open={open}
            value={current.href}
            pages={pages}
            onClose={() => setOpen(false)}
            onSelect={(_page, href) => {
              onChange({ target: 'internal', href });
              setOpen(false);
            }}
          />
        </>
      ) : (
        <input
          value={current.href}
          onChange={(event) => onChange({ target: 'external', href: event.target.value })}
          placeholder="https://contoh.com"
          className="h-10 w-100 rounded-lg border border-slate-200 bg-white px-3 font-mono text-xs text-slate-800"
        />
      )}
    </div>
  );
}

const buttonLinkField = {
  type: 'custom',
  label: 'Tautan tombol',
  render: ({ value, onChange }) => <ButtonLinkField value={value} onChange={onChange} />,
};

function ArrowLinkField({ value, onChange }) {
  const current = {
    enabled: Boolean(value?.enabled),
    target: value?.target === 'external' ? 'external' : 'internal',
    href: value?.href || '',
  };

  return (
    <div className="d-flex flex-column gap-2">
      <label className="d-flex align-items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={current.enabled}
          onChange={(event) => onChange({ ...current, enabled: event.target.checked })}
        />
        Tambahkan tombol panah
      </label>
      {current.enabled ? (
        <ButtonLinkField
          value={current}
          onChange={(next) => onChange({ ...next, enabled: true })}
        />
      ) : null}
    </div>
  );
}

const arrowLinkField = {
  type: 'custom',
  label: 'Tombol panah',
  render: ({ value, onChange }) => <ArrowLinkField value={value} onChange={onChange} />,
};
const emptyArrowLink = { enabled: false, target: 'internal', href: '' };

const educationItemsField = {
  type: 'array',
  label: 'Riwayat pendidikan',
  arrayFields: {
    company: { type: 'text', label: 'Nama' },
    period: { type: 'text', label: 'Periode' },
    logoUrl: imageField,
  },
  defaultItemProps: { company: 'Nama sekolah', period: '2020 - 2024', logoUrl: '' },
  getItemSummary: (item) => item.company || 'Sekolah',
};

const defaultEducation = [
  { id: 'edu-smp', company: 'SMP Negeri 1 Surabaya', period: '2016 - 2019', logoUrl: schoolSmp },
  { id: 'edu-smk', company: 'SMK Negeri 1 Surabaya', period: '2019 - 2022', logoUrl: schoolSmk },
  { id: 'edu-univ', company: 'Universitas Pembangunan Nasional "Veteran" Jawa Timur', period: '2022 - Present', logoUrl: schoolUniv },
];

const tagFields = {
  name: { type: 'text', label: 'Nama' },
  icon: { type: 'select', label: 'Ikon', options: techIconOptions },
};

const heroCopy = 'Transforming complex challenges into immersive, high-performance 3D web experiences through elegant engineering and creative vision.';

export const portfolioComponents = {
  SiteHeader: {
    label: 'Header',
    fields: {
      brand: { type: 'text', label: 'Nama' },
    },
    defaultProps: { brand: 'Bayu' },
    render: ({ brand }) => (
      <Dark>
        <Header brand={brand} embedded />
      </Dark>
    ),
  },
  Hero: {
    label: 'Hero',
    fields: {
      name: { type: 'text', label: 'Nama' },
      role: { type: 'text', label: 'Peran' },
      description: { type: 'textarea', label: 'Deskripsi' },
      image: imageField,
      socials: {
        type: 'array',
        label: 'Sosial media',
        arrayFields: {
          label: { type: 'text', label: 'Nama' },
          url: { type: 'text', label: 'Tautan' },
          icon: socialIconField,
        },
        defaultItemProps: { label: 'Sosial media', url: 'https://', icon: 'website' },
        getItemSummary: (item) => item.label || 'Sosial media',
      },
      buttonLabel: { type: 'text', label: 'Teks tombol utama' },
      buttonLink: buttonLinkField,
      portfolioLabel: { type: 'text', label: 'Teks tombol kedua' },
      portfolioLink: { ...buttonLinkField, label: 'Tautan tombol kedua' },
    },
    defaultProps: {
      name: 'Marcello Bayu Denar W',
      role: 'Software Engineer',
      description: heroCopy,
      image: heroPhoto,
      socials: [
        { label: 'Portfolio', url: '#', icon: 'website' },
        { label: 'GitHub', url: '#', icon: 'github' },
        { label: 'Twitter', url: '#', icon: 'twitter' },
        { label: 'Email', url: '#', icon: 'email' },
      ],
      buttonLabel: 'Get in touch',
      buttonLink: { target: 'internal', href: '/contact' },
      portfolioLabel: 'View portfolio',
      portfolioLink: { target: 'internal', href: '/portofolio' },
    },
    render: ({ name, role, description, image, socials, buttonLabel, buttonLink, portfolioLabel, portfolioLink }) => (
      <Dark>
        <HeroSection
          name={name}
          role={role}
          description={description}
          image={image}
          socials={socials}
          buttonLabel={buttonLabel}
          buttonHref={buttonLink?.href}
          buttonTarget={buttonLink?.target}
          portfolioLabel={portfolioLabel}
          portfolioHref={portfolioLink?.href}
          portfolioTarget={portfolioLink?.target}
        />
      </Dark>
    ),
  },
  About: {
    label: 'About',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
      paragraphs: {
        type: 'array',
        label: 'Paragraf',
        arrayFields: {
          text: { type: 'textarea', label: 'Teks' },
        },
        defaultItemProps: { text: 'Paragraf baru.' },
        getItemSummary: (item) => item.text || 'Paragraf',
      },
      education: educationItemsField,
      arrowLink: arrowLinkField,
    },
    defaultProps: {
      index: '01',
      title: 'About',
      arrowLink: emptyArrowLink,
      education: defaultEducation,
      paragraphs: [
        { text: 'I am a passionate Software Engineer dedicated to transforming complex challenges into efficient, modern, and user-centric web experiences. I focus on building clean, well-architected solutions that blend robust backend logic with intuitive frontend design.' },
        { text: 'Driven by curiosity, I continuously expand my technical skillset across modern frameworks, cloud technologies, and distributed systems to build high-performance software.' },
      ],
    },
    render: ({ index, title, paragraphs, education, arrowLink }) => (
      <Dark>
        <About
          index={index}
          arrowLink={arrowLink}
          education={education}
          data={{
            title,
            description: (paragraphs || []).map((item) => item.text).filter(Boolean),
          }}
        />
      </Dark>
    ),
  },
  Education: {
    label: 'Pendidikan',
    fields: {
      items: educationItemsField,
    },
    defaultProps: {
      items: defaultEducation,
    },
    render: ({ items }) => (
      <Dark>
        <Education data={items} />
      </Dark>
    ),
  },
  Experience: {
    label: 'Experience',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
      items: {
        type: 'array',
        label: 'Pengalaman',
        arrayFields: {
          company: { type: 'text', label: 'Instansi' },
          role: { type: 'text', label: 'Peran' },
          period: { type: 'text', label: 'Periode' },
          location: { type: 'text', label: 'Lokasi' },
          websiteUrl: { type: 'text', label: 'Situs' },
          description: { type: 'textarea', label: 'Deskripsi (satu baris satu poin)' },
          logoUrl: imageField,
        },
        defaultItemProps: {
          company: 'Nama instansi',
          role: 'Peran',
          period: '2024 - Present',
          location: '',
          websiteUrl: '',
          description: 'Deskripsi singkat.',
          logoUrl: '',
        },
        getItemSummary: (item) => item.company || 'Pengalaman',
      },
      arrowLink: arrowLinkField,
    },
    defaultProps: {
      index: '02',
      title: 'Experience',
      arrowLink: emptyArrowLink,
      items: [
        {
          id: 'exp-1',
          logoUrl: schoolUniv,
          company: 'Direktorat Teknologi Informasi UNAND',
          role: 'Intern Web Dev',
          period: 'April 2026 - Present',
          description: 'Developed an integrated HRIS system, from Figma prototyping and database design to full implementation, effectively optimizing HR administration workflows through collaborative development.',
        },
      ],
    },
    render: ({ index, title, items, arrowLink }) => (
      <Dark>
        <Experience index={index} title={title} items={items} arrowLink={arrowLink} />
      </Dark>
    ),
  },
  Portfolio: {
    label: 'Portfolio',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
      projects: {
        type: 'array',
        label: 'Proyek',
        arrayFields: {
          badge: { type: 'text', label: 'Lencana' },
          title: { type: 'text', label: 'Judul' },
          description: { type: 'textarea', label: 'Deskripsi' },
          imageUrl: imageField,
          detailLabel: { type: 'text', label: 'Teks tautan' },
          detailLink: { ...buttonLinkField, label: 'Tautan detail' },
          tags: {
            type: 'array',
            label: 'Tag',
            arrayFields: tagFields,
            defaultItemProps: { name: 'React', icon: 'javascript' },
            getItemSummary: (item) => item.name || 'Tag',
          },
        },
        defaultItemProps: {
          badge: 'In Development',
          title: 'Judul proyek',
          description: 'Deskripsi singkat.',
          imageUrl: '',
          detailLabel: 'View Detail',
          detailLink: { target: 'internal', href: '' },
          tags: [],
        },
        getItemSummary: (item) => item.title || 'Proyek',
      },
      arrowLink: arrowLinkField,
    },
    defaultProps: {
      index: '03',
      title: 'Portfolio',
      arrowLink: emptyArrowLink,
      projects: defaultProjects.slice(0, 3),
    },
    render: ({ index, title, projects, arrowLink }) => (
      <Dark>
        <Portfolio index={index} title={title} projects={projects} arrowLink={arrowLink} />
      </Dark>
    ),
  },
  TechStack: {
    label: 'Tech stack',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
      categories: {
        type: 'array',
        label: 'Kategori',
        arrayFields: {
          title: { type: 'text', label: 'Judul' },
          subtitle: { type: 'text', label: 'Subjudul' },
          headerIcon: { type: 'text', label: 'Ikon header' },
          items: {
            type: 'array',
            label: 'Item',
            arrayFields: {
              name: { type: 'text', label: 'Nama' },
              icon: { type: 'select', label: 'Ikon', options: techIconOptions },
            },
            defaultItemProps: { name: 'React', icon: 'react' },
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
      },
      arrowLink: arrowLinkField,
    },
    defaultProps: {
      index: '02',
      title: 'TechStack',
      arrowLink: emptyArrowLink,
      categories: techCategories,
    },
    render: ({ index, title, categories, arrowLink }) => (
      <Dark>
        <Tech index={index} title={title} categories={categories} arrowLink={arrowLink} />
      </Dark>
    ),
  },
  Contact: {
    label: 'Kontak',
    fields: {
      index: { type: 'text', label: 'Nomor' },
      title: { type: 'text', label: 'Judul' },
      intro: { type: 'textarea', label: 'Pengantar' },
      contactName: { type: 'text', label: 'Nama' },
      address: { type: 'textarea', label: 'Alamat' },
      phone: { type: 'text', label: 'Nomor telepon' },
      email: { type: 'text', label: 'Email (mengarah ke Gmail)' },
      mapQuery: { type: 'text', label: 'Lokasi peta' },
      socials: {
        type: 'array',
        label: 'Sosial media',
        arrayFields: {
          label: { type: 'text', label: 'Nama' },
          url: { type: 'text', label: 'Tautan' },
          icon: socialIconField,
        },
        defaultItemProps: { label: 'Sosial media', url: 'https://', icon: 'website' },
        getItemSummary: (item) => item.label || 'Sosial media',
      },
      formTitle: { type: 'text', label: 'Judul formulir' },
      nameLabel: { type: 'text', label: 'Label nama' },
      emailLabel: { type: 'text', label: 'Label email' },
      messageLabel: { type: 'text', label: 'Label pesan' },
      namePlaceholder: { type: 'text', label: 'Placeholder nama' },
      emailPlaceholder: { type: 'text', label: 'Placeholder email' },
      messagePlaceholder: { type: 'text', label: 'Placeholder pesan' },
      buttonLabel: { type: 'text', label: 'Teks tombol' },
      successText: { type: 'text', label: 'Pesan sukses' },
      showHeader: {
        type: 'custom',
        label: 'Judul bagian',
        render: ({ value, onChange }) => (
          <label className="d-flex align-items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={value !== false} onChange={(event) => onChange(event.target.checked)} />
            Tampilkan judul bagian
          </label>
        ),
      },
      showInfo: {
        type: 'custom',
        label: 'Info dan peta',
        render: ({ value, onChange }) => (
          <label className="d-flex align-items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={Boolean(value)} onChange={(event) => onChange(event.target.checked)} />
            Tampilkan info dan peta
          </label>
        ),
      },
      arrowLink: arrowLinkField,
    },
    defaultProps: {
      index: '05',
      title: 'Contact',
      arrowLink: emptyArrowLink,
      intro: "Have a project in mind or just want to chat? I'm always open to new opportunities and collaborations. Let's build something great together!",
      contactName: 'Marcello Bayu Denar W',
      address: contactInfo.address,
      phone: contactInfo.phone,
      email: contactInfo.email,
      mapQuery: contactInfo.mapQuery,
      socials: [
        { label: 'Portfolio', url: '#', icon: 'website' },
        { label: 'GitHub', url: '#', icon: 'github' },
        { label: 'Twitter', url: '#', icon: 'twitter' },
        { label: 'Email', url: contactInfo.email, icon: 'email' },
      ],
      formTitle: 'Send a Message',
      nameLabel: 'Your name',
      emailLabel: 'Email address',
      messageLabel: 'Message',
      namePlaceholder: 'John Doe',
      emailPlaceholder: 'john@example.com',
      messagePlaceholder: 'Tell me about your project...',
      buttonLabel: 'Send Message',
      successText: 'Thanks. Your message is ready.',
      showHeader: true,
      showInfo: false,
    },
    render: (props) => (
      <Motion className="w-100">
        <Dark>
          <Contact {...props} />
        </Dark>
      </Motion>
    ),
  },
  DevNotice: {
    label: 'Pengumuman',
    fields: {
      title: { type: 'text', label: 'Judul' },
      subtitle: { type: 'text', label: 'Subjudul' },
      items: {
        type: 'array',
        label: 'Poin',
        arrayFields: {
          icon: { type: 'text', label: 'Ikon' },
          text: { type: 'textarea', label: 'Teks' },
        },
        defaultItemProps: { icon: 'info', text: 'Catatan baru.' },
        getItemSummary: (item) => item.text || 'Poin',
      },
    },
    defaultProps: {
      title: 'Tahap Pengembangan',
      subtitle: 'Tampilan Desktop & Tablet',
      items: [
        { icon: 'devices', text: 'Tampilan desktop dan tablet sedang dalam tahap pengembangan.' },
        { icon: 'smartphone', text: 'Saat ini dioptimalkan untuk tampilan mobile.' },
        { icon: 'aspect_ratio', text: 'Kecilkan resolusi browser (< 768px) untuk melihat tampilan mobile.' },
      ],
    },
    render: ({ title, subtitle, items }) => (
      <Dark>
        <DevNotice embedded title={title} subtitle={subtitle} items={items} />
      </Dark>
    ),
  },
  SiteFooter: {
    label: 'Footer',
    fields: {
      credit: { type: 'text', label: 'Kredit' },
      name: { type: 'text', label: 'Nama' },
    },
    defaultProps: { credit: '2511532011', name: 'Bayu' },
    render: ({ credit, name }) => (
      <Dark>
        <Footer credit={credit} name={name} />
      </Dark>
    ),
  },
};
