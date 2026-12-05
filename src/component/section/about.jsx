import HeroSection from '../layout/Hero.jsx';
import { Education } from './career.jsx';
import Reveal from './Reveal.jsx';
import SectionArrow from './SectionArrow.jsx';

function Plain({ children }) {
    return <div>{children}</div>;
}

const defaultAboutData = {
    title: 'About',
    description: [
        "I am a passionate Software Engineer dedicated to transforming complex challenges into efficient, modern, and user-centric web experiences. I focus on building clean, well-architected solutions that blend robust backend logic with intuitive frontend design.",
        "Driven by curiosity, I continuously expand my technical skillset across modern frameworks, cloud technologies, and distributed systems to build high-performance software."
    ]
};

export const About = ({ data = defaultAboutData, index = '01', education, arrowLink, reveal = false, withHero = false }) => {
    const Wrap = reveal ? Reveal : Plain;
    return (
        <section id="about" className="d-flex w-100 scroll-mt-20 flex-column gap-12">
            {withHero ? <HeroSection scrollTarget="#about-details" /> : null}
            <Wrap>
            <div id="about-details" className="d-flex scroll-mt-20 flex-column gap-4">
                <header className="mb-4 d-flex w-100 align-items-center justify-content-between gap-4">
                    <div className="section-rule d-inline-block pb-2 border-b border-neutral-300 dark-border-white/15">
                        <h2 className="d-flex align-items-center gap-2.5 text-sm sm-text-base fw-semibold tracking-[0.2em] text-uppercase text-neutral-900 dark-text-zinc-100">
                            <span className="text-neutral-900 dark-text-zinc-100 font-mono fw-medium tracking-normal">[{index}]</span>
                            <span>{data.title}</span>
                        </h2>
                    </div>
                    <SectionArrow link={arrowLink} />
                </header>

                <div className="d-flex w-100 flex-column gap-3.5 leading-relaxed text-neutral-900 dark-text-zinc-100">
                    {data.description.map((paragraph, index) => (
                        <p key={index} className="w-100 text-justify">{paragraph}</p>
                    ))}
                </div>
            </div>
            </Wrap>

            {education ? (
              <Wrap>
                <Education data={education} />
              </Wrap>
            ) : null}
        </section>
    );
};

export default About;
