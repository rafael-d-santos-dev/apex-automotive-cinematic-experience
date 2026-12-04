import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function StudioAtmosphere() {
  const rootRef = useRef<HTMLDivElement>(null);
  const zenithRef = useRef<HTMLDivElement>(null);
  const floorRef = useRef<HTMLDivElement>(null);
  const crimsonRef = useRef<HTMLDivElement>(null);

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
    const root = rootRef.current;
    const zenith = zenithRef.current;
    const floor = floorRef.current;
    const crimson = crimsonRef.current;

    if (!root || !zenith || !floor || !crimson) {
      return;
    }

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(zenith, { opacity: 0.72, xPercent: 0, yPercent: 0, scale: 1 });
        gsap.set(floor, { opacity: 0.78, xPercent: 0, yPercent: 0, scale: 1 });
        gsap.set(crimson, { opacity: 0.42, xPercent: 0, yPercent: 0, scale: 1 });
        return;
      }

      const mm = gsap.matchMedia();
      const heroEl = document.getElementById('hero');
      const designEl = document.getElementById('design');
      const startTrigger = heroEl ?? designEl ?? document.documentElement;

      const buildTimeline = (isDesktop: boolean) => {
        gsap.set(zenith, {
          opacity: 0.74,
          xPercent: isDesktop ? -2 : 0,
          yPercent: 0,
          scale: 1,
        });
        gsap.set(floor, {
          opacity: 0.74,
          xPercent: 0,
          yPercent: isDesktop ? 1 : 0.5,
          scale: 1,
        });
        gsap.set(crimson, {
          opacity: 0.18,
          xPercent: 0,
          yPercent: 0,
          scale: 0.98,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: startTrigger,
            start: heroEl
              ? () => {
                  const heroTop = heroEl.getBoundingClientRect().top + window.scrollY;
                  const heroTrack = Math.max(0, heroEl.offsetHeight - window.innerHeight);
                  return Math.round(heroTop + heroTrack * 0.84);
                }
              : designEl
                ? 'top bottom'
                : 'top top',
            endTrigger: document.documentElement,
            end: 'bottom bottom',
            scrub: isDesktop ? 0.55 : 0.4,
            invalidateOnRefresh: true,
          },
        });

        // 0.00 -> 0.15: Hero 0.84 -> 1.00 dissolve into Design entry (continuous studio handoff)
        tl.to(
          zenith,
          {
            opacity: 0.8,
            xPercent: 0,
            ease: 'none',
            duration: 0.15,
          },
          0
        )
          .to(
            floor,
            {
              opacity: 0.78,
              yPercent: 0,
              ease: 'none',
              duration: 0.15,
            },
            0
          )
          .to(
            crimson,
            {
              opacity: 0.24,
              scale: 0.99,
              ease: 'none',
              duration: 0.15,
            },
            0
          )
          // 0.15 -> 0.39: Design into Engineering (softbox centers, caliper crimson wakes)
          .to(
            zenith,
            {
              opacity: 0.9,
              xPercent: isDesktop ? 3 : 0,
              ease: 'none',
              duration: 0.24,
            },
            0.15
          )
          .to(
            floor,
            {
              opacity: 0.82,
              ease: 'none',
              duration: 0.24,
            },
            0.15
          )
          .to(
            crimson,
            {
              opacity: 0.46,
              scale: 1,
              ease: 'none',
              duration: 0.24,
            },
            0.15
          )
          // 0.39 -> 0.69: Engineering into Performance (wide lateral sweep)
          .to(
            zenith,
            {
              opacity: 0.78,
              xPercent: isDesktop ? -2 : 0,
              ease: 'none',
              duration: 0.3,
            },
            0.39
          )
          .to(
            floor,
            {
              opacity: 0.9,
              ease: 'none',
              duration: 0.3,
            },
            0.39
          )
          .to(
            crimson,
            {
              opacity: 0.36,
              xPercent: isDesktop ? 4 : 0,
              ease: 'none',
              duration: 0.3,
            },
            0.39
          )
          // 0.69 -> 0.89: Performance into Final Reveal (focus narrows, crimson taillight peak)
          .to(
            zenith,
            {
              opacity: 0.52,
              xPercent: 0,
              ease: 'none',
              duration: 0.2,
            },
            0.69
          )
          .to(
            floor,
            {
              opacity: 0.94,
              ease: 'none',
              duration: 0.2,
            },
            0.69
          )
          .to(
            crimson,
            {
              opacity: 0.92,
              xPercent: 0,
              scale: 1.06,
              ease: 'none',
              duration: 0.2,
            },
            0.69
          )
          // 0.89 -> 1.00: Final Reveal into Footer (calm grounded resolution)
          .to(
            zenith,
            {
              opacity: 0.44,
              ease: 'none',
              duration: 0.11,
            },
            0.89
          )
          .to(
            floor,
            {
              opacity: 0.86,
              ease: 'none',
              duration: 0.11,
            },
            0.89
          )
          .to(
            crimson,
            {
              opacity: 0.3,
              scale: 0.98,
              ease: 'none',
              duration: 0.11,
            },
            0.89
          );
      };

      mm.add('(min-width: 768px)', () => {
        buildTimeline(true);
      });

      mm.add('(max-width: 767px)', () => {
        buildTimeline(false);
      });

      return () => {
        mm.revert();
      };
    }, rootRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden bg-[#050507]"
    >
      {/* Layer 1: Zenith Softbox (overhead cool architectural studio key) */}
      <div
        ref={zenithRef}
        className="absolute -inset-x-[12%] top-0 h-[70vh] opacity-75 bg-[radial-gradient(ellipse_68%_56%_at_50%_0%,rgba(226,232,240,0.085)_0%,rgba(180,192,210,0.032)_46%,transparent_80%)]"
      />

      {/* Layer 2: Floor Horizon Bounce (continuous studio ground plane reflection) */}
      <div
        ref={floorRef}
        className="absolute inset-x-0 bottom-0 h-[56vh] opacity-70 bg-[radial-gradient(ellipse_88%_62%_at_50%_100%,rgba(28,33,43,0.42)_0%,rgba(15,18,24,0.2)_50%,transparent_84%)]"
      />

      {/* Layer 3: Crimson Ambient Key (restrained rear/caliper accent) */}
      <div
        ref={crimsonRef}
        className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_46vmax_at_72%_52%,rgba(217,30,42,0.095)_0%,rgba(140,16,26,0.03)_38%,transparent_72%)]"
      />
    </div>
  );
}
