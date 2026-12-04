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
        <section id="about" className="flex w-full scroll-mt-20 flex-col gap-12">
            {withHero ? <HeroSection scrollTarget="#about-details" /> : null}
            <Wrap>
            <div id="about-details" className="flex scroll-mt-20 flex-col gap-4">
                <header className="mb-4 flex w-full items-center justify-between gap-4">
                    <div className="section-rule inline-block pb-2 border-b border-neutral-300 dark:border-white/15">
                        <h2 className="flex items-center gap-2.5 text-sm sm:text-base font-semibold tracking-[0.2em] uppercase text-neutral-900 dark:text-zinc-100">
                            <span className="text-neutral-900 dark:text-zinc-100 font-mono font-medium tracking-normal">[{index}]</span>
                            <span>{data.title}</span>
                        </h2>
                    </div>
                    <SectionArrow link={arrowLink} />
                </header>

                <div className="flex w-full flex-col gap-3.5 leading-relaxed text-neutral-900 dark:text-zinc-100">
                    {data.description.map((paragraph, index) => (
                        <p key={index} className="w-full text-justify">{paragraph}</p>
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
