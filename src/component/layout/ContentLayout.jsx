import { createContext, useContext } from 'react';
import BottomNav from './BottomNav.jsx';
import Footer from './footer.jsx';
import Header from './header.jsx';
import HeroSection from './Hero.jsx';

const ContentLayoutContext = createContext(false);

export default function ContentLayout({
  children,
  className = '',
  innerClassName = '',
  maxWidth = 'md-max-w-7xl',
  header,
  hero,
  heroPanel,
  withAside = true,
  paddingClass = 'px-4 md-px-8 lg-px-12',
  contentClass = 'pb-28 md-pb-12 md-py-12',
  topClass = 'pt-6 md-pt-12',
  desktopZoom = true,
  homeDots = false,
}) {
  const nested = useContext(ContentLayoutContext);
  if (nested) return children;

  const pageHeader = header ?? <Header />;
  const stackedHero = withAside ? (hero ?? <HeroSection />) : null;
  const panelHero = withAside ? (heroPanel ?? <HeroSection variant="panel" />) : null;

  return (
    <ContentLayoutContext.Provider value={true}>
      <main
        className={[
          'position-relative min-vh-100 w-100 mw-100 overflow-x-clip bg-transparent font-sans text-neutral-900 antialiased selection-bg-neutral-900 selection-text-white',
          homeDots ? 'has-home-dots' : '',
          className,
        ].filter(Boolean).join(' ')}
      >
        {homeDots ? <div className="home-hero-dots" aria-hidden="true" /> : null}
        <div className="position-relative z-10 d-flex min-vh-100 w-100 min-w-0 flex-column">
          {pageHeader}
          <div className="h-20 flex-shrink-0" aria-hidden="true" />
          <div className={desktopZoom ? 'page-desktop-zoom d-flex min-h-0 min-w-0 flex-fill flex-column' : 'd-flex min-h-0 min-w-0 flex-fill flex-column'}>
          <div className={['mx-auto d-flex w-100 min-w-0 flex-fill flex-column', paddingClass, withAside ? 'md-min-h-[calc(100vh-4rem)] flex-md-row align-items-md-start' : '', maxWidth].filter(Boolean).join(' ')}>
            {withAside ? (
              <aside className="w-100 flex-shrink-0 md-sticky md-top-16 md-z-20 md-h-[calc(100vh-4rem)] md-w-[24%] md-overflow-hidden">
                <div className="d-md-none">{stackedHero}</div>
                <div className="d-none h-100 d-md-block">{panelHero}</div>
              </aside>
            ) : null}
            <div className={['min-w-0 w-100 mw-100 flex-fill', contentClass, withAside ? 'md-pl-12' : ''].filter(Boolean).join(' ')}>
              <div className={['mx-auto d-flex w-100 min-w-0 mw-100 flex-column gap-20 pb-16 md-pb-0', topClass, innerClassName].filter(Boolean).join(' ')}>
                {children}
              </div>
            </div>
          </div>
          <Footer />
          </div>
          <BottomNav />
        </div>
      </main>
    </ContentLayoutContext.Provider>
  );
}
