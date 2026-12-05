import GalleryCarousel from './component/section/Carousel.jsx'
import ContentLayout from './component/layout/ContentLayout.jsx'
import HeroSection from './component/layout/Hero.jsx'
import Portfolio from './component/section/portofolio.jsx'
import Reveal from './component/section/Reveal.jsx'
import Tech from './component/section/techStack.jsx'
import './App.css'

export function ContactCta() {
  return (
    <section className="card-surface position-relative isolate overflow-hidden rounded-lg px-5 py-10 text-center sm-px-6 sm-py-12 md-px-12 md-py-16">
      <h2 className="text-gradient mx-auto mt-4 max-w-2xl text-balance text-3xl font-extrabold tracking-tight md-text-5xl">
        Punya ide proyek? Mari wujudkan bersama.
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-pretty text-base leading-relaxed text-neutral-600 dark-text-zinc-400">
        Ceritakan kebutuhanmu, dan saya akan membantu dari rancangan sampai rilis.
      </p>
      <div className="mt-8 d-flex flex-wrap align-items-center justify-content-center gap-3">
        <a href="/contact" className="press group d-inline-flex align-items-center gap-2 rounded-lg bg-neutral-900 dark-bg-zinc-100 px-6 py-3.5 text-sm fw-semibold text-white dark-text-zinc-950 shadow-[0_10px_24px_rgba(0,0,0,0.18)] transition-colors hover-bg-neutral-800 dark-hover-bg-zinc-200">
          <span className="material-symbols-outlined text-[18px]">send</span>
          Hubungi saya
        </a>
      </div>
    </section>
  )
}

function App() {
  return (
    <ContentLayout withAside={false} homeDots contentClass="pb-20 md-pb-16" innerClassName="gap-24 md-gap-32">
      <HeroSection />
      <Reveal>
        <GalleryCarousel index="01" />
      </Reveal>
      <Reveal>
        <Tech index="02" reveal />
      </Reveal>
      <Reveal>
        <Portfolio index="03" reveal />
      </Reveal>
    </ContentLayout>
  )
}

export default App
