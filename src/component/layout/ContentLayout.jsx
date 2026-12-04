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
  maxWidth = 'md:max-w-7xl',
  header,
  hero,
  heroPanel,
  withAside = true,
  paddingClass = 'px-4 md:px-8 lg:px-12',
  contentClass = 'pb-28 md:pb-12 md:py-12',
  topClass = 'pt-6 md:pt-12',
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
          'relative min-h-screen w-full max-w-full overflow-x-clip bg-transparent font-sans text-neutral-900 antialiased selection:bg-neutral-900 selection:text-white',
          homeDots ? 'has-home-dots' : '',
          className,
        ].filter(Boolean).join(' ')}
      >
        {homeDots ? <div className="home-hero-dots" aria-hidden="true" /> : null}
        <div className="relative z-10 flex min-h-screen w-full min-w-0 flex-col">
          {pageHeader}
          <div className="h-20 shrink-0" aria-hidden="true" />
          <div className={desktopZoom ? 'page-desktop-zoom flex min-h-0 min-w-0 flex-1 flex-col' : 'flex min-h-0 min-w-0 flex-1 flex-col'}>
          <div className={['mx-auto flex w-full min-w-0 flex-1 flex-col', paddingClass, withAside ? 'md:min-h-[calc(100vh-4rem)] md:flex-row md:items-start' : '', maxWidth].filter(Boolean).join(' ')}>
            {withAside ? (
              <aside className="w-full shrink-0 md:sticky md:top-16 md:z-20 md:h-[calc(100vh-4rem)] md:w-[24%] md:overflow-hidden">
                <div className="md:hidden">{stackedHero}</div>
                <div className="hidden h-full md:block">{panelHero}</div>
              </aside>
            ) : null}
            <div className={['min-w-0 w-full max-w-full flex-1', contentClass, withAside ? 'md:pl-12' : ''].filter(Boolean).join(' ')}>
              <div className={['mx-auto flex w-full min-w-0 max-w-full flex-col gap-20 pb-16 md:pb-0', topClass, innerClassName].filter(Boolean).join(' ')}>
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
