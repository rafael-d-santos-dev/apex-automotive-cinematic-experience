import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SIDE_PROFILE_URL } from '../data/sequenceConfig';

gsap.registerPlugin(ScrollTrigger);

// Aligned to 1600x900 side-profile studio plate (apex_side_profile_1797442412941.jpg)
const ROOF_ARC_PATH =
  'M 545 368 C 660 296, 800 268, 945 274 C 1100 280, 1265 332, 1425 392';
const SHOULDER_LINE_PATH =
  'M 145 452 C 300 412, 465 395, 650 404 C 835 412, 965 408, 1085 415';
const REAR_LIGHT_PATH =
  'M 990 434 C 1135 406, 1300 392, 1472 408 L 1418 434 L 1504 436';

type ProportionKey = 'roof' | 'shoulder' | 'rear';

const PROPORTION_NOTES: Array<{
  key: ProportionKey;
  index: string;
  title: string;
  detail: string;
  accent: string;
}> = [
  {
    key: 'roof',
    index: '01',
    title: 'Roof Arc',
    detail: 'Recessed fastback canopy drawn uninterrupted toward the rear deck.',
    accent: 'bg-[#F4F5F7]/85',
  },
  {
    key: 'shoulder',
    index: '02',
    title: 'Shoulder Line',
    detail: 'Single continuous flank crease channelled from fender extraction to haunch.',
    accent: 'bg-[#9CA3AF]/85',
  },
  {
    key: 'rear',
    index: '03',
    title: 'Rear Signature',
    detail: 'Razor-thin crimson LED blade wrapping the sculpted rear quarter.',
    accent: 'bg-[#D91E2A]',
  },
];

export function DesignSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const stageGroupRef = useRef<HTMLDivElement>(null);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const roofPathRef = useRef<SVGPathElement>(null);
  const shoulderPathRef = useRef<SVGPathElement>(null);
  const rearLightPathRef = useRef<SVGPathElement>(null);

  const [imgFailed, setImgFailed] = useState(false);
  const [highlightedLine, setHighlightedLine] = useState<ProportionKey | null>(null);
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
    const header = headerRef.current;
    const stageGroup = stageGroupRef.current;
    const imageWrap = imageWrapRef.current;
    const roofPath = roofPathRef.current;
    const shoulderPath = shoulderPathRef.current;
    const rearLightPath = rearLightPathRef.current;

    if (
      !section ||
      !header ||
      !stageGroup ||
      !imageWrap ||
      !roofPath ||
      !shoulderPath ||
      !rearLightPath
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
        gsap.set(imageWrap, { opacity: 1 });
        gsap.set(stageGroup, { y: 0, scale: 1 });
        gsap.set(header, { y: 0, opacity: 1 });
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
          opacity: 0.7,
        });
        gsap.set(imageWrap, {
          opacity: isDesktop ? 0.65 : 0.72,
        });
        gsap.set(stageGroup, {
          y: isDesktop ? 10 : 6,
          scale: isDesktop ? 1.012 : 1.008,
        });
        gsap.set(header, {
          y: isDesktop ? 10 : 6,
          opacity: 0.85,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 92%',
            end: 'top 18%',
            scrub: isDesktop ? 0.5 : 0.38,
            invalidateOnRefresh: true,
          },
        });

        tl.to(
          header,
          {
            y: 0,
            opacity: 1,
            ease: 'none',
            duration: 0.42,
          },
          0
        )
          .to(
            imageWrap,
            {
              opacity: 1,
              ease: 'none',
              duration: 0.52,
            },
            0
          )
          .to(
            stageGroup,
            {
              y: 0,
              scale: 1,
              ease: 'none',
              duration: 0.62,
            },
            0
          )
          .to(
            roofPath,
            {
              strokeDashoffset: 0,
              ease: 'none',
              duration: 0.45,
            },
            0.12
          )
          .to(
            shoulderPath,
            {
              strokeDashoffset: 0,
              ease: 'none',
              duration: 0.45,
            },
            0.18
          )
          .to(
            rearLightPath,
            {
              strokeDashoffset: 0,
              opacity: 1,
              ease: 'none',
              duration: 0.42,
            },
            0.34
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

  const getLineOpacity = (key: ProportionKey) => {
    if (!highlightedLine) return undefined;
    return highlightedLine === key ? 1 : 0.25;
  };

  return (
    <section
      id="design"
      ref={sectionRef}
      aria-labelledby="design-heading"
      className="apex-section pt-10 pb-16 md:pt-14 md:pb-20 lg:pt-16 lg:pb-24"
    >
      {/* Top Editorial Header Row */}
      <div
        ref={headerRef}
        className="apex-shell flex flex-col md:flex-row md:items-end justify-between gap-4 md:gap-10 will-change-transform"
      >
        <div className="max-w-xl">
          <p className="apex-eyebrow">01. Exterior Proportion</p>
          <h2
            id="design-heading"
            className="mt-2.5 apex-heading text-[2rem] sm:text-[2.375rem] md:text-[2.75rem] lg:text-[3.25rem] xl:text-[3.65rem]"
          >
            Sculpted for Unbroken Air
          </h2>
        </div>

        <p className="max-w-[44ch] text-sm sm:text-[15px] lg:text-base leading-[1.6] text-[#D1D5DB]">
          Seen in pure orthogonal profile, the low sculpted hood and recessed
          fastback cabin carry a single unbroken tension line straight into the
          crimson rear light blade.
        </p>
      </div>

      {/* Horizontal Side-Profile Silhouette Stage */}
      <div className="mt-6 md:mt-8 w-full">
        <div className="apex-shell px-0 md:px-12 lg:px-16">
          <div className="relative w-full aspect-[16/9] md:aspect-[24/10] overflow-hidden bg-transparent">
            <div className="absolute inset-x-0 top-1/2 -translate-y-[52%] w-full aspect-[16/9]">
              <div
                ref={stageGroupRef}
                className="relative w-full h-full will-change-transform"
              >
                {/* Vehicle Plate Reveal Layer */}
                <div
                  ref={imageWrapRef}
                  className="absolute inset-0 will-change-[opacity]"
                >
                  <div className="w-full h-full [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.8)_3%,black_6%,black_94%,rgba(0,0,0,0.8)_97%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.8)_3%,black_6%,black_94%,rgba(0,0,0,0.8)_97%,transparent_100%)]">
                    <div className="relative w-full h-full [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.35)_13%,black_23%,black_85%,rgba(0,0,0,0.55)_94%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.35)_13%,black_23%,black_85%,rgba(0,0,0,0.55)_94%,transparent_100%)]">
                      {!imgFailed ? (
                        <img
                          src={SIDE_PROFILE_URL}
                          alt="APEX R-01 pure orthogonal side profile showing the low hood, sweeping fastback roof arc, side extraction vent, forged wheels, and crimson rear light blade"
                          referrerPolicy="no-referrer"
                          loading="lazy"
                          decoding="async"
                          onError={() => setImgFailed(true)}
                          className="w-full h-full object-cover object-center select-none block"
                        />
                      ) : (
                        <div
                          role="img"
                          aria-label="APEX R-01 side profile studio fallback"
                          className="w-full h-full bg-[radial-gradient(ellipse_at_50%_52%,rgba(56,62,74,0.38),#0B0C0F_68%,transparent)]"
                        />
                      )}

                      {/* Restrained top & perimeter atmospheric blend into StudioAtmosphere */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050507]/85 via-transparent via-[24%] to-[#050507]/55"
                      />
                    </div>
                  </div>
                </div>

                {/* Locked 1600x900 Inline SVG Contour Overlay */}
                <svg
                  viewBox="0 0 1600 900"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  <path
                    ref={roofPathRef}
                    d={ROOF_ARC_PATH}
                    stroke="#F4F5F7"
                    strokeOpacity={getLineOpacity('roof') ?? 0.85}
                    strokeWidth={highlightedLine === 'roof' ? '2.8' : '2.1'}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="transition-[stroke-opacity,stroke-width] duration-200"
                  />
                  <path
                    ref={shoulderPathRef}
                    d={SHOULDER_LINE_PATH}
                    stroke="#B4BAC5"
                    strokeOpacity={getLineOpacity('shoulder') ?? 0.78}
                    strokeWidth={highlightedLine === 'shoulder' ? '2.5' : '1.7'}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    className="transition-[stroke-opacity,stroke-width] duration-200"
                  />
                  <path
                    ref={rearLightPathRef}
                    d={REAR_LIGHT_PATH}
                    stroke="#D91E2A"
                    strokeOpacity={getLineOpacity('rear') ?? 1}
                    strokeWidth={highlightedLine === 'rear' ? '3.6' : '2.8'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    className="transition-[stroke-opacity,stroke-width] duration-200"
                  />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal 3-Column Unboxed Proportion Strip */}
      <div className="apex-shell mt-5 md:mt-6">
        <dl className="border-t border-white/[0.08] pt-5 grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-10">
          {PROPORTION_NOTES.map((note) => {
            const isHighlighted = highlightedLine === note.key;
            return (
              <div
                key={note.index}
                onMouseEnter={() => setHighlightedLine(note.key)}
                onMouseLeave={() => setHighlightedLine(null)}
                className={`space-y-1.5 transition-opacity duration-200 ${
                  highlightedLine && !isHighlighted ? 'opacity-60' : 'opacity-100'
                }`}
              >
                <dt className="flex items-center gap-3 font-mono text-xs tracking-[0.1em] text-[#F4F5F7]">
                  <span aria-hidden="true" className={`inline-block w-4 h-[2px] ${note.accent}`} />
                  <span className="tabular-nums text-[#9CA3AF]">{note.index}</span>
                  <span>{note.title}</span>
                </dt>
                <dd className="text-sm leading-relaxed text-[#B4BAC5]">
                  {note.detail}
                </dd>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
