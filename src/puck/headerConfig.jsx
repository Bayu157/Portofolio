import Header from '../component/layout/header.jsx';

export const DEFAULT_HEADER_PUCK_DATA = {
  root: { props: { title: 'Header' } },
  content: [
    {
      type: 'SiteHeader',
      props: { id: 'site-header-1', brand: 'Bayu' },
    },
  ],
};

function SiteHeaderPreview({ brand }) {
  return (
    <div className="min-h-[24rem] bg-[#0a0a0a]">
      <Header brand={brand} embedded />
    </div>
  );
}

export const headerPuckConfig = {
  root: {
    fields: {
      title: { type: 'text', label: 'Judul editor' },
    },
    render: ({ children }) => <div className="min-h-screen bg-[#0a0a0a]">{children}</div>,
  },
  components: {
    SiteHeader: {
      label: 'Header navbar',
      fields: {
        brand: { type: 'text', label: 'Nama situs' },
      },
      defaultProps: { brand: 'Bayu' },
      render: SiteHeaderPreview,
    },
  },
};
