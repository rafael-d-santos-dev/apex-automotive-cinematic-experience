import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MASTER_PLATE_URL } from '../data/sequenceConfig';

gsap.registerPlugin(ScrollTrigger);

const ROOF_ARC_PATH =
  'M 445 344 C 520 292, 625 232, 790 227 C 960 225, 1085 268, 1235 336';
const SHOULDER_LINE_PATH =
  'M 152 406 C 275 390, 465 352, 620 335 C 760 324, 900 342, 1014 367';
const REAR_LIGHT_PATH =
  'M 1014 367 C 1095 344, 1185 329, 1268 344 L 1244 376';

export function DesignSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageGroupRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const roofPathRef = useRef<SVGPathElement>(null);
  const shoulderPathRef = useRef<SVGPathElement>(null);
  const rearLightPathRef = useRef<SVGPathElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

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
    const stageGroup = stageGroupRef.current;
    const imageWrap = imageWrapRef.current;
    const roofPath = roofPathRef.current;
    const shoulderPath = shoulderPathRef.current;
    const rearLightPath = rearLightPathRef.current;
    const copy = copyRef.current;

    if (
      !section ||
      !stageGroup ||
      !imageWrap ||
      !roofPath ||
      !shoulderPath ||
      !rearLightPath ||
      !copy
    ) {
      return;
    }

    const roofLen = roofPath.getTotalLength();
    const shoulderLen = shoulderPath.getTotalLength();
    const rearLen = rearLightPath.getTotalLength();

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set([roofPath, shoulderPath, rearLightPath], {
          strokeDasharray: 'none',
          strokeDashoffset: 0,
          opacity: 1,
        });
        gsap.set(imageWrap, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
        gsap.set(stageGroup, { x: 0, y: 0, scale: 1 });
        gsap.set(copy, { y: 0, opacity: 1 });
        return;
      }

      const mm = gsap.matchMedia();

      const buildTimeline = (isDesktop: boolean) => {
        gsap.set(roofPath, {
          strokeDasharray: roofLen,
          strokeDashoffset: roofLen,
        });
        gsap.set(shoulderPath, {
          strokeDasharray: shoulderLen,
          strokeDashoffset: shoulderLen,
        });
        gsap.set(rearLightPath, {
          strokeDasharray: rearLen,
          strokeDashoffset: rearLen,
          opacity: 0.45,
        });
        gsap.set(imageWrap, {
          clipPath: isDesktop ? 'inset(0% 5% 0% 0%)' : 'inset(0% 4% 0% 0%)',
          opacity: isDesktop ? 0.5 : 0.58,
        });
        gsap.set(stageGroup, {
          x: isDesktop ? 10 : 0,
          y: isDesktop ? 12 : 8,
          scale: isDesktop ? 1.015 : 1.01,
        });
        gsap.set(copy, {
          y: isDesktop ? 14 : 10,
          opacity: 0.72,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top bottom',
            end: 'bottom 86%',
            scrub: isDesktop ? 0.55 : 0.4,
            invalidateOnRefresh: true,
          },
        });

        tl.to(
          roofPath,
          {
            strokeDashoffset: 0,
            ease: 'none',
            duration: 0.48,
          },
          0.08
        )
          .to(
            shoulderPath,
            {
              strokeDashoffset: 0,
              ease: 'none',
              duration: 0.48,
            },
            0.14
          )
          .to(
            imageWrap,
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              ease: 'none',
              duration: 0.56,
            },
            0.04
          )
          .to(
            stageGroup,
            {
              x: 0,
              y: 0,
              scale: 1,
              ease: 'none',
              duration: 0.68,
            },
            0.04
          )
          .to(
            rearLightPath,
            {
              strokeDashoffset: 0,
              opacity: 1,
              ease: 'none',
              duration: 0.34,
            },
            0.54
          )
          .to(
            copy,
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              duration: 0.45,
            },
            0.04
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
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="design"
      ref={sectionRef}
      aria-labelledby="design-heading"
      className="apex-section pt-8 md:pt-14 lg:pt-16"
    >
      <div className="apex-shell flex flex-col md:flex-row md:items-center gap-8 md:gap-10 lg:gap-14">
        {/* Left Editorial Column (Desktop) / Upper Column (Mobile) */}
        <div
          ref={copyRef}
          className="relative z-20 w-full md:w-[40%] lg:w-[33%] xl:w-[31%] shrink-0 will-change-transform"
        >
          <p className="apex-eyebrow">
            01 · DESIGN
          </p>

          <h2
            id="design-heading"
            className="mt-3 apex-heading text-[1.875rem] sm:text-[2.125rem] md:text-[2.25rem] lg:text-[2.95rem] xl:text-[3.5rem]"
          >
            Sculpted for Unbroken Air
          </h2>

          <p className="mt-4 max-w-[38ch] text-sm sm:text-[15px] lg:text-base leading-[1.6] text-[#D1D5DB]">
            Low-hood proportions and a recessed cabin guide the eye across smooth
            surface transitions, tying the roof arc and continuous shoulder line
            into a single crimson rear light blade.
          </p>

          {/* Connected SVG contour annotations */}
          <dl className="mt-6 pt-5 border-t border-white/[0.08] space-y-2.5 max-w-[38ch]">
            <div className="flex items-baseline justify-between gap-4">
              <dt className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.1em] uppercase text-[#F4F5F7] whitespace-nowrap shrink-0">
                <span
                  aria-hidden="true"
                  className="inline-block w-3.5 h-[1.5px] bg-[#F4F5F7]/85"
                />
                Roof Arc
              </dt>
              <dd className="text-xs text-[#9CA3AF] text-right">
                Recessed canopy sweep
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4">
              <dt className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.1em] uppercase text-[#D1D5DB] whitespace-nowrap shrink-0">
                <span
                  aria-hidden="true"
                  className="inline-block w-3.5 h-[1.5px] bg-[#9CA3AF]/85"
                />
                Shoulder Line
              </dt>
              <dd className="text-xs text-[#9CA3AF] text-right">
                Continuous flank crease
              </dd>
            </div>

            <div className="flex items-baseline justify-between gap-4">
              <dt className="inline-flex items-center gap-2.5 font-mono text-[11px] tracking-[0.1em] uppercase text-[#F4F5F7] whitespace-nowrap shrink-0">
                <span
                  aria-hidden="true"
                  className="inline-block w-3.5 h-[2px] bg-[#D91E2A]"
                />
                Rear Signature
              </dt>
              <dd className="text-xs text-[#9CA3AF] text-right">
                Crimson rear light blade
              </dd>
            </div>
          </dl>
        </div>

        {/* Right Vehicle & SVG Contour Stage (Desktop) / Lower Visual (Mobile) */}
        <div className="relative -mx-5 w-[calc(100%+2.5rem)] md:mx-0 md:w-[60%] lg:w-[67%] xl:w-[69%] md:-mr-12 lg:-mr-16">
          <div
            ref={stageGroupRef}
            className="relative w-full aspect-[1376/768] will-change-transform"
          >
            {/* Vehicle Plate Reveal Layer */}
            <div
              ref={imageWrapRef}
              className="absolute inset-0 will-change-[clip-path,opacity]"
            >
              {/* Soft outer studio feathering into StudioAtmosphere without crossing into the editorial text column */}
              <div className="w-full h-full [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.75)_4%,black_10%,black_93%,rgba(0,0,0,0.55)_97.5%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.75)_4%,black_10%,black_93%,rgba(0,0,0,0.55)_97.5%,transparent_100%)] md:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.45)_5%,rgba(0,0,0,0.85)_10%,black_15%,black_92%,rgba(0,0,0,0.55)_97.5%,transparent_100%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.45)_5%,rgba(0,0,0,0.85)_10%,black_15%,black_92%,rgba(0,0,0,0.55)_97.5%,transparent_100%)]">
                <div className="relative w-full h-full [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.58)_7%,black_16%,black_86%,rgba(0,0,0,0.55)_95%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.58)_7%,black_16%,black_86%,rgba(0,0,0,0.55)_95%,transparent_100%)]">
                  {!imgFailed ? (
                    <img
                      src={MASTER_PLATE_URL}
                      alt="APEX R-01 three-quarter studio view showing the recessed cabin, low hood, continuous shoulder line, and narrow red rear light blade"
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      onError={() => setImgFailed(true)}
                      className="w-full h-full object-fill select-none block"
                    />
                  ) : (
                    <div
                      role="img"
                      aria-label="APEX R-01 dark graphite studio silhouette fallback"
                      className="w-full h-full bg-[radial-gradient(ellipse_at_55%_48%,rgba(56,62,74,0.35),#0B0C0F_68%,transparent)]"
                    />
                  )}

                  {/* Restrained atmospheric left transition & low-key studio falloff inside feathering */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/38 via-transparent to-transparent md:from-[#050507]/52 md:via-[#050507]/16 md:via-[18%] md:to-transparent"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none hidden md:block absolute inset-0 bg-[radial-gradient(ellipse_at_58%_50%,transparent_44%,rgba(5,5,7,0.42)_82%,rgba(5,5,7,0.64)_100%)]"
                  />
                </div>
              </div>
            </div>

            {/* Locked 1376x768 Inline SVG Contour Overlay */}
            <svg
              viewBox="0 0 1376 768"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full"
            >
              <path
                ref={roofPathRef}
                d={ROOF_ARC_PATH}
                stroke="#F4F5F7"
                strokeOpacity="0.82"
                strokeWidth="2.2"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                ref={shoulderPathRef}
                d={SHOULDER_LINE_PATH}
                stroke="#9CA3AF"
                strokeOpacity="0.72"
                strokeWidth="1.8"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                ref={rearLightPathRef}
                d={REAR_LIGHT_PATH}
                stroke="#D91E2A"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>
          </div>
        </div>
      </div>
    </section>
  );
}
