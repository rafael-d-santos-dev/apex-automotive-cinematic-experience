import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUp } from 'lucide-react';
import { MASTER_PLATE_URL } from '../data/sequenceConfig';

gsap.registerPlugin(ScrollTrigger);

export function FinalRevealSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const vehicleWrapRef = useRef<HTMLDivElement>(null);
  const redGlowRef = useRef<HTMLDivElement>(null);

  const [imgFailed, setImgFailed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const copy = copyRef.current;
    const vehicleWrap = vehicleWrapRef.current;
    const redGlow = redGlowRef.current;

    if (!section || !copy || !vehicleWrap || !redGlow) {
      return;
    }

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(vehicleWrap, { opacity: 1, y: 0, clipPath: 'none' });
        gsap.set(redGlow, { opacity: 1 });
        gsap.set(copy, { opacity: 1, y: 0 });
        return;
      }

      const mm = gsap.matchMedia();

      const setupReveal = (isDesktop: boolean) => {
        const startClip = isDesktop
          ? 'circle(14% at 74% 48%)'
          : 'inset(0% 0% 0% 24%)';
        const endClip = isDesktop
          ? 'circle(120% at 74% 48%)'
          : 'inset(0% 0% 0% 0%)';

        gsap.set(vehicleWrap, {
          opacity: isDesktop ? 0.28 : 0.36,
          y: isDesktop ? 10 : 6,
          clipPath: startClip,
        });
        gsap.set(redGlow, { opacity: 0 });
        gsap.set(copy, { opacity: 0.78, y: isDesktop ? 10 : 8 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 90%',
            end: 'top 22%',
            scrub: isDesktop ? 0.55 : 0.4,
            invalidateOnRefresh: true,
          },
        });

        tl.to(
          vehicleWrap,
          {
            clipPath: endClip,
            opacity: 1,
            y: 0,
            duration: 0.88,
            ease: 'none',
          },
          0
        )
          .to(
            redGlow,
            {
              opacity: 1,
              duration: 0.75,
              ease: 'none',
            },
            0.1
          )
          .to(
            copy,
            {
              opacity: 1,
              y: 0,
              duration: 0.5,
              ease: 'none',
            },
            0.04
          );
      };

      mm.add('(min-width: 768px)', () => {
        setupReveal(true);
      });

      mm.add('(max-width: 767px)', () => {
        setupReveal(false);
      });

      return () => {
        mm.revert();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);


  const handleReturnToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <section
      id="reveal"
      ref={sectionRef}
      aria-labelledby="reveal-heading"
      className="relative w-full overflow-hidden bg-transparent text-[#F4F5F7] flex flex-col justify-between pt-16 pb-10 md:pt-14 md:pb-10 lg:pt-16 lg:pb-12"
    >
      {/* Top architectural separator */}
      <div aria-hidden="true" className="apex-hairline" />

      {/* Main Finale Composition */}
      <div className="apex-shell my-auto flex flex-col md:flex-row md:items-center gap-8 md:gap-10 lg:gap-14">
        {/* Left Editorial Column (Desktop) / Upper Content (Mobile) */}
        <div
          ref={copyRef}
          className="relative z-20 w-full md:w-[40%] lg:w-[33%] xl:w-[31%] shrink-0 will-change-transform"
        >
          <p className="apex-eyebrow">
            04 · FINAL REVEAL
          </p>

          <h2
            id="reveal-heading"
            className="mt-3 apex-heading text-[1.875rem] sm:text-[2.125rem] md:text-[2.25rem] lg:text-[2.95rem] xl:text-[3.5rem]"
          >
            Presence in Every Line
          </h2>

          <p className="mt-4 max-w-[38ch] text-sm sm:text-[15px] lg:text-base leading-[1.6] text-[#D1D5DB]">
            From the fastback roof arc and sculpted front-quarter forms to the
            forged rear wheel and crimson light blade, each angle resolves into
            quiet proportion and shadow.
          </p>

          {/* Single Discreet Editorial Action */}
          <div className="mt-6">
            <button
              type="button"
              onClick={handleReturnToTop}
              className={`group inline-flex items-center gap-2.5 min-h-[44px] py-2 pr-3 text-xs font-medium tracking-[0.12em] uppercase text-[#D1D5DB] hover:text-[#F4F5F7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              }`}
            >
              <ArrowUp
                className={`w-3.5 h-3.5 text-[#D91E2A] ${
                  prefersReducedMotion
                    ? 'transition-none'
                    : 'transition-transform duration-150 group-hover:-translate-y-0.5'
                }`}
                aria-hidden="true"
              />
              <span>Return to Opening Frame</span>
            </button>
          </div>
        </div>

        {/* Right Rear-Quarter Visual Stage (Desktop) / Full-Bleed Lower 4:3 Stage (Mobile) */}
        <div className="relative -mx-5 w-[calc(100%+2.5rem)] md:mx-0 md:w-[60%] lg:w-[67%] xl:w-[69%] md:-mr-10 lg:-mr-14">
          <div className="relative w-full aspect-[4/3] md:aspect-[16/11] overflow-hidden bg-transparent">
            <div
              ref={vehicleWrapRef}
              className="absolute inset-0 will-change-[transform,opacity,clip-path]"
            >
              {/* Soft outer studio feathering into StudioAtmosphere (crimson peak + floor bounce) */}
              <div className="w-full h-full [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.65)_6%,black_16%,black_91%,rgba(0,0,0,0.6)_96.5%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.65)_6%,black_16%,black_91%,rgba(0,0,0,0.6)_96.5%,transparent_100%)]">
                <div className="relative w-full h-full [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.72)_5%,black_14%,black_85%,rgba(0,0,0,0.58)_95%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.72)_5%,black_14%,black_85%,rgba(0,0,0,0.58)_95%,transparent_100%)]">
                  {!imgFailed ? (
                    <img
                      src={MASTER_PLATE_URL}
                      alt="Low-key studio close crop of the APEX R-01 fastback roof line, rear quarter fender, rear forged wheel, and narrow glowing red rear light signature"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-cover object-[76%_48%] md:object-[78%_48%] origin-[76%_48%] md:origin-[78%_48%] scale-[1.18] md:scale-[1.24] brightness-[0.88] contrast-[1.08] select-none block"
                    />
                  ) : (
                    <div
                      role="img"
                      aria-label="APEX R-01 dark obsidian and crimson finale fallback"
                      className="w-full h-full bg-[radial-gradient(ellipse_at_72%_46%,rgba(217,30,42,0.22),rgba(42,46,56,0.32)_35%,transparent_78%)]"
                    />
                  )}

                  {/* Restrained left editorial legibility veil & subtle low-key studio falloff inside studio feathering */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/55 via-[#050507]/18 via-28% to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_68%_48%,transparent_42%,rgba(5,5,7,0.48)_82%,rgba(5,5,7,0.7)_100%)]"
                  />
                </div>
              </div>
            </div>

            {/* Restrained red atmospheric glow emphasizing the existing rear light signature */}
            <div
              ref={redGlowRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_24%_38%_at_74%_44%,rgba(217,30,42,0.22),rgba(217,30,42,0.06)_48%,transparent_94%)] will-change-[opacity]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
