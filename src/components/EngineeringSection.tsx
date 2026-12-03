import { useCallback, useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MASTER_PLATE_URL } from '../data/sequenceConfig';

gsap.registerPlugin(ScrollTrigger);

interface MaterialItem {
  index: string;
  label: string;
}

const MATERIAL_ITEMS: MaterialItem[] = [
  { index: '01', label: 'Carbon-Cell Matrix' },
  { index: '02', label: 'Forged Ten-Spoke' },
  { index: '03', label: 'Fender Extraction' },
];

export function EngineeringSection() {
  const patternId = useId();
  const gridPatternId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const flipCardRef = useRef<HTMLDivElement>(null);
  const frontFaceRef = useRef<HTMLDivElement>(null);
  const backFaceRef = useRef<HTMLDivElement>(null);
  const backContentRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);
  const exteriorLayerRef = useRef<HTMLDivElement>(null);
  const exteriorImageRef = useRef<HTMLImageElement>(null);
  const desktopDividerRef = useRef<SVGLineElement>(null);
  const mobileDividerRef = useRef<HTMLDivElement>(null);

  const flipTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const isSpecViewRef = useRef(false);
  const hasMountedFlipRef = useRef(false);
  const specPlateId = useId();

  const [isSpecView, setIsSpecView] = useState(false);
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

  const applySplitProgress = useCallback((split: number, isDesktop: boolean) => {
    const exteriorLayer = exteriorLayerRef.current;
    const exteriorImg = exteriorImageRef.current;
    const desktopDivider = desktopDividerRef.current;
    const mobileDivider = mobileDividerRef.current;

    if (!exteriorLayer) return;

    const clamped = Math.max(0, Math.min(1, split));
    const lineOpacity = Math.min(1, clamped * 2.2).toFixed(3);

    if (isDesktop) {
      const topX = 100 - clamped * 36; // 100% -> 64%
      const botX = 100 - clamped * 54; // 100% -> 46%
      exteriorLayer.style.clipPath = `polygon(0% 0%, ${topX.toFixed(2)}% 0%, ${botX.toFixed(2)}% 100%, 0% 100%)`;

      if (exteriorImg) {
        const shiftX = (1 - clamped) * 14;
        exteriorImg.style.transform = `translate3d(${shiftX.toFixed(2)}px, 0, 0) scale(1.48)`;
      }
      if (desktopDivider) {
        desktopDivider.setAttribute('x1', `${topX.toFixed(2)}%`);
        desktopDivider.setAttribute('x2', `${botX.toFixed(2)}%`);
        desktopDivider.style.opacity = lineOpacity;
      }
      if (mobileDivider) {
        mobileDivider.style.opacity = '0';
      }
    } else {
      const bottomCut = clamped * 38; // 0% -> 38% upward reveal
      exteriorLayer.style.clipPath = `inset(0% 0% ${bottomCut.toFixed(2)}% 0%)`;

      if (exteriorImg) {
        const shiftY = (1 - clamped) * 8;
        exteriorImg.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0) scale(1.36)`;
      }
      if (mobileDivider) {
        mobileDivider.style.top = `${(100 - bottomCut).toFixed(2)}%`;
        mobileDivider.style.opacity = lineOpacity;
      }
      if (desktopDivider) {
        desktopDivider.style.opacity = '0';
      }
    }
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const copy = copyRef.current;
    if (!section || !copy) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        applySplitProgress(1, window.innerWidth >= 768);
        gsap.set(copy, { y: 0, opacity: 1 });

        const onResize = () => {
          applySplitProgress(1, window.innerWidth >= 768);
        };
        window.addEventListener('resize', onResize);
        return () => window.removeEventListener('resize', onResize);
      }

      const mm = gsap.matchMedia();

      const setupReveal = (isDesktop: boolean) => {
        const proxy = { split: 0 };
        applySplitProgress(0, isDesktop);
        gsap.set(copy, { y: 12 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            end: 'bottom bottom',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        tl.to(
          proxy,
          {
            split: 1,
            ease: 'none',
            duration: 0.85,
            onUpdate: () => {
              applySplitProgress(proxy.split, isDesktop);
            },
          },
          0.08
        ).to(
          copy,
          {
            y: 0,
            ease: 'none',
            duration: 0.45,
          },
          0.05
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
  }, [prefersReducedMotion, applySplitProgress]);

  // Synchronize 3D/2D stage layout on mount, breakpoint changes, and reduced-motion toggles
  useEffect(() => {
    const flipCard = flipCardRef.current;
    const frontFace = frontFaceRef.current;
    const backFace = backFaceRef.current;
    const backContent = backContentRef.current;
    const sheen = sheenRef.current;

    if (!flipCard || !frontFace || !backFace || !sheen) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        flipTimelineRef.current?.kill();
        flipTimelineRef.current = null;
        const showBack = isSpecViewRef.current;
        gsap.set(flipCard, {
          clearProps: 'transformStyle',
          rotateY: 0,
          scale: 1,
          z: 0,
        });
        gsap.set(frontFace, {
          rotateY: 0,
          opacity: showBack ? 0 : 1,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: 'none',
          visibility: showBack ? 'hidden' : 'visible',
          pointerEvents: showBack ? 'none' : 'auto',
        });
        gsap.set(backFace, {
          rotateY: 0,
          opacity: showBack ? 1 : 0,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: 'none',
          visibility: showBack ? 'visible' : 'hidden',
          pointerEvents: showBack ? 'auto' : 'none',
        });
        if (backContent) {
          gsap.set(backContent, { opacity: 1, scale: 1, y: 0 });
        }
        gsap.set(sheen, { opacity: 0, xPercent: -100 });
        return;
      }

      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        flipTimelineRef.current?.kill();
        flipTimelineRef.current = null;
        const showBack = isSpecViewRef.current;
        gsap.set(flipCard, {
          transformStyle: 'preserve-3d',
          rotateY: showBack ? 180 : 0,
          scale: 1,
          z: 0,
        });
        gsap.set(frontFace, {
          rotateY: 0,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: 'none',
          visibility: showBack ? 'hidden' : 'visible',
          pointerEvents: showBack ? 'none' : 'auto',
        });
        gsap.set(backFace, {
          rotateY: 180,
          opacity: 1,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: 'none',
          visibility: showBack ? 'visible' : 'hidden',
          pointerEvents: showBack ? 'auto' : 'none',
        });
        if (backContent) {
          gsap.set(backContent, { opacity: 1, scale: 1, y: 0 });
        }
        gsap.set(sheen, { opacity: 0, xPercent: -100 });
      });

      mm.add('(max-width: 767px)', () => {
        flipTimelineRef.current?.kill();
        flipTimelineRef.current = null;
        const showBack = isSpecViewRef.current;
        gsap.set(flipCard, {
          clearProps: 'transformStyle',
          rotateY: 0,
          scale: 1,
          z: 0,
        });
        gsap.set(frontFace, {
          rotateY: 0,
          opacity: showBack ? 0 : 1,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: 'none',
          visibility: showBack ? 'hidden' : 'visible',
          pointerEvents: showBack ? 'none' : 'auto',
        });
        gsap.set(backFace, {
          rotateY: 0,
          opacity: showBack ? 1 : 0,
          x: 0,
          y: 0,
          scale: 1,
          clipPath: 'none',
          visibility: showBack ? 'visible' : 'hidden',
          pointerEvents: showBack ? 'auto' : 'none',
        });
        if (backContent) {
          gsap.set(backContent, { opacity: 1, scale: 1, y: 0 });
        }
        gsap.set(sheen, { opacity: 0, xPercent: -100 });
      });

      return () => {
        flipTimelineRef.current?.kill();
        flipTimelineRef.current = null;
        mm.revert();
      };
    }, flipCardRef);

    return () => {
      flipTimelineRef.current?.kill();
      flipTimelineRef.current = null;
      ctx.revert();
    };
  }, [prefersReducedMotion]);

  // Execute flip / mobile transition when user toggles view
  useEffect(() => {
    const prevIsSpecView = isSpecViewRef.current;
    isSpecViewRef.current = isSpecView;

    if (!hasMountedFlipRef.current) {
      hasMountedFlipRef.current = true;
      return;
    }

    if (prevIsSpecView === isSpecView) {
      return;
    }

    const flipCard = flipCardRef.current;
    const frontFace = frontFaceRef.current;
    const backFace = backFaceRef.current;
    const backContent = backContentRef.current;
    const sheen = sheenRef.current;

    if (!flipCard || !frontFace || !backFace || !sheen) return;

    flipTimelineRef.current?.kill();
    flipTimelineRef.current = null;

    const showBack = isSpecView;

    if (prefersReducedMotion) {
      gsap.set(flipCard, { rotateY: 0, scale: 1, z: 0 });
      gsap.set(frontFace, {
        rotateY: 0,
        opacity: showBack ? 0 : 1,
        x: 0,
        y: 0,
        scale: 1,
        clipPath: 'none',
        visibility: showBack ? 'hidden' : 'visible',
        pointerEvents: showBack ? 'none' : 'auto',
      });
      gsap.set(backFace, {
        rotateY: 0,
        opacity: showBack ? 1 : 0,
        x: 0,
        y: 0,
        scale: 1,
        clipPath: 'none',
        visibility: showBack ? 'visible' : 'hidden',
        pointerEvents: showBack ? 'auto' : 'none',
      });
      if (backContent) {
        gsap.set(backContent, { opacity: 1, scale: 1, y: 0 });
      }
      gsap.set(sheen, { opacity: 0 });
      return;
    }

    const isDesktop = window.innerWidth >= 768;

    if (isDesktop) {
      const syncFaceVisibility = () => {
        const angle = Number(gsap.getProperty(flipCard, 'rotateY')) || 0;
        const backVisible = angle >= 90;
        frontFace.style.visibility = backVisible ? 'hidden' : 'visible';
        frontFace.style.pointerEvents = backVisible ? 'none' : 'auto';
        backFace.style.visibility = backVisible ? 'visible' : 'hidden';
        backFace.style.pointerEvents = backVisible ? 'auto' : 'none';
      };

      const tl = gsap.timeline({
        onComplete: () => {
          frontFace.style.visibility = showBack ? 'hidden' : 'visible';
          frontFace.style.pointerEvents = showBack ? 'none' : 'auto';
          backFace.style.visibility = showBack ? 'visible' : 'hidden';
          backFace.style.pointerEvents = showBack ? 'auto' : 'none';
          gsap.set(sheen, { opacity: 0 });
          flipTimelineRef.current = null;
        },
      });

      tl.to(
        flipCard,
        {
          rotateY: showBack ? 180 : 0,
          duration: 0.95,
          ease: 'power3.inOut',
          onUpdate: syncFaceVisibility,
        },
        0
      )
        .to(
          flipCard,
          {
            z: -36,
            scale: 0.97,
            duration: 0.475,
            ease: 'power2.in',
          },
          0
        )
        .to(
          flipCard,
          {
            z: 0,
            scale: 1,
            duration: 0.475,
            ease: 'power2.out',
          },
          0.475
        )
        .fromTo(
          sheen,
          { xPercent: -90, opacity: 0 },
          {
            xPercent: 90,
            opacity: 0.22,
            duration: 0.475,
            ease: 'power1.in',
          },
          0.1
        )
        .to(
          sheen,
          {
            opacity: 0,
            duration: 0.35,
            ease: 'power1.out',
          },
          0.52
        );

      flipTimelineRef.current = tl;
    } else {
      const outgoing = showBack ? frontFace : backFace;
      const incoming = showBack ? backFace : frontFace;
      const exitX = showBack ? -26 : 26;
      const enterX = showBack ? 26 : -26;
      const enterClip = showBack
        ? 'inset(0% 0% 0% 100%)'
        : 'inset(0% 100% 0% 0%)';

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(outgoing, {
            visibility: 'hidden',
            pointerEvents: 'none',
            opacity: 0,
            x: 0,
            y: 0,
            scale: 1,
            clipPath: 'none',
          });
          gsap.set(incoming, {
            visibility: 'visible',
            pointerEvents: 'auto',
            opacity: 1,
            x: 0,
            y: 0,
            scale: 1,
            clipPath: 'none',
          });
          if (backContent) {
            gsap.set(backContent, { opacity: 1, scale: 1, y: 0 });
          }
          flipTimelineRef.current = null;
        },
      });

      gsap.set(outgoing, {
        visibility: 'visible',
        pointerEvents: 'none',
        clipPath: 'none',
      });
      gsap.set(incoming, {
        visibility: 'visible',
        pointerEvents: 'auto',
        opacity: 0,
        x: enterX,
        y: 0,
        scale: 1.02,
        clipPath: enterClip,
      });

      if (showBack && backContent) {
        gsap.set(backContent, { opacity: 0.2, scale: 0.96, y: 8 });
      }

      tl.to(
        outgoing,
        {
          opacity: 0,
          x: exitX,
          scale: 0.97,
          duration: 0.32,
          ease: 'power2.inOut',
        },
        0
      ).to(
        incoming,
        {
          opacity: 1,
          x: 0,
          scale: 1,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.5,
          ease: 'power3.out',
        },
        0.14
      );

      if (showBack && backContent) {
        tl.to(
          backContent,
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.42,
            ease: 'power2.out',
          },
          0.22
        );
      }

      flipTimelineRef.current = tl;
    }
  }, [isSpecView, prefersReducedMotion]);

  return (
    <section
      id="engineering"
      ref={sectionRef}
      aria-labelledby="engineering-heading"
      className="relative w-full overflow-hidden bg-[#050507] text-[#F4F5F7] py-14 md:py-24 lg:py-32"
    >
      {/* Top architectural separator matching DesignSection */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 md:px-12 flex flex-col-reverse md:flex-row md:items-center gap-6 md:gap-8">
        {/* Left Editorial Column (Desktop) / Lower Column (Mobile) */}
        <div
          ref={copyRef}
          className="relative z-20 w-full md:w-[30%] lg:w-[28%] shrink-0 will-change-transform"
        >
          <p className="text-xs font-medium tracking-[0.16em] text-[#9CA3AF]">
            02 · ENGINEERING
          </p>

          <h2
            id="engineering-heading"
            className="mt-2.5 font-display font-bold tracking-[0.02em] text-[#F4F5F7] leading-[0.95] text-balance"
            style={{ fontSize: 'clamp(2.15rem, 3.6vw, 3.5rem)' }}
          >
            Carbon Mass. Forged Poise.
          </h2>

          {/* Minimal semantic material index */}
          <ul className="mt-6 space-y-2.5">
            {MATERIAL_ITEMS.map((item) => (
              <li key={item.index} className="flex items-baseline gap-3">
                <span className="font-mono text-xs tabular-nums tracking-[0.1em] text-[#D91E2A] shrink-0">
                  {item.index}
                </span>
                <span className="text-sm font-medium text-[#F4F5F7] tracking-[0.01em]">
                  {item.label}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <button
              type="button"
              aria-pressed={isSpecView}
              aria-controls={specPlateId}
              onClick={() => setIsSpecView((prev) => !prev)}
              className={`group inline-flex items-center gap-3 min-h-[44px] px-4 py-2.5 border border-white/15 bg-[#0B0C0F]/80 hover:border-white/35 text-xs font-medium tracking-[0.12em] uppercase text-[#F4F5F7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 ${
                  prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
                } ${isSpecView ? 'bg-[#D91E2A]' : 'bg-[#F4F5F7]/75 group-hover:bg-[#D91E2A]'}`}
              />
              <span>
                {isSpecView ? 'View Exterior Study' : 'Inspect Spec Plate'}
              </span>
            </button>
          </div>

          <p className="mt-5 text-[11px] tracking-[0.02em] text-[#9CA3AF]">
            Conceptual study — non-production specifications.
          </p>
        </div>

        {/* Right Visual Stage (Desktop) / Upper Stage (Mobile) */}
        <div className="relative -mx-5 w-[calc(100%+2.5rem)] md:mx-0 md:w-[70%] lg:w-[72%] min-w-0">
          {/* Perspective container (no overflow-hidden here to preserve 3D context) */}
          <div
            id={specPlateId}
            className="relative w-full aspect-[10/9] sm:aspect-[4/3] md:aspect-[16/11] md:[perspective:1400px]"
          >
            {/* 3D Flip Card Wrapper (no overflow-hidden or filter so preserve-3d stays intact) */}
            <div
              ref={flipCardRef}
              className="relative w-full h-full will-change-transform"
            >
              {/* FRONT FACE — Exterior Study (Original split stage preserved) */}
              <div
                ref={frontFaceRef}
                aria-hidden={isSpecView}
                className="absolute inset-0 overflow-hidden bg-[#0B0C0F] [backface-visibility:hidden]"
              >
            {/* Underlying Abstract Conceptual Carbon-Inspired Layer */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[#0B0C0F]"
            >
              <svg
                className="w-full h-full block"
                xmlns="http://www.w3.org/2000/svg"
                preserveAspectRatio="none"
              >
                <defs>
                  <pattern
                    id={patternId}
                    width="12"
                    height="12"
                    patternUnits="userSpaceOnUse"
                  >
                    <rect width="12" height="12" fill="#0B0C0F" />
                    <path d="M0 0h6v6H0zM6 6h6v6H6z" fill="#14161B" />
                    <path
                      d="M0 6l6-6M6 12l6-6"
                      stroke="#1E222B"
                      strokeWidth="0.75"
                      strokeOpacity="0.65"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill={`url(#${patternId})`} />
              </svg>

              {/* Subtle grazing studio light across the conceptual material layer */}
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_30%,rgba(244,245,247,0.08),rgba(217,30,42,0.025)_42%,rgba(5,5,7,0.88)_86%)]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#050507]/85 via-transparent to-[#050507]/55" />

              {/* Subtle conceptual material visualization label */}
              <div className="absolute bottom-4 right-5 md:bottom-6 md:right-7 text-right">
                <p className="font-mono text-[11px] tracking-[0.14em] text-[#D1D5DB]/85">
                  CONCEPTUAL MATERIAL STUDY
                </p>
              </div>
            </div>

            {/* Exterior Medium-Close Crop Layer (Front Wheel, Red Caliper, Fender & Air Outlet) */}
            <div
              ref={exteriorLayerRef}
              className="absolute inset-0 overflow-hidden will-change-[clip-path]"
            >
              {!imgFailed ? (
                <img
                  ref={exteriorImageRef}
                  src={MASTER_PLATE_URL}
                  alt="Medium-close studio crop of the APEX R-01 front ten-spoke forged wheel, red brake caliper, sculpted fender, and front-quarter side air outlet"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  decoding="async"
                  onError={() => setImgFailed(true)}
                  style={{
                    objectPosition: '46% 60%',
                    transformOrigin: '46% 60%',
                  }}
                  className="w-full h-full object-cover select-none block will-change-transform"
                />
              ) : (
                <div
                  role="img"
                  aria-label="APEX R-01 graphite studio fallback"
                  className="w-full h-full bg-[radial-gradient(ellipse_at_46%_58%,rgba(72,78,92,0.35),#0B0C0F_72%,#050507)]"
                />
              )}

              {/* Subtle outer edge blending without darkening caliper/wheel contrast */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/75 via-transparent to-[#050507]/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/75 via-transparent to-[#050507]/55"
              />
            </div>

            {/* Desktop Diagonal Divider Line */}
            <svg
              aria-hidden="true"
              className="pointer-events-none hidden md:block absolute inset-0 w-full h-full"
              preserveAspectRatio="none"
            >
              <line
                ref={desktopDividerRef}
                x1="100%"
                y1="0%"
                x2="100%"
                y2="100%"
                stroke="#F4F5F7"
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            </svg>

            {/* Mobile Horizontal Curtain Divider Line */}
            <div
              ref={mobileDividerRef}
              aria-hidden="true"
              className="pointer-events-none md:hidden absolute inset-x-0 h-px bg-gradient-to-r from-transparent via-[#F4F5F7]/55 to-transparent opacity-0"
            />
              </div>

              {/* BACK FACE — Automotive Engineering Board */}
              <div
                ref={backFaceRef}
                aria-hidden={!isSpecView}
                className="absolute inset-0 overflow-hidden bg-[#07080B] [backface-visibility:hidden]"
              >
                {/* Shared Carbon Weave + Engineering Blueprint Grid Substrate */}
                <svg
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full block opacity-75"
                  xmlns="http://www.w3.org/2000/svg"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <pattern
                      id={gridPatternId}
                      width="40"
                      height="40"
                      patternUnits="userSpaceOnUse"
                    >
                      <path
                        d="M 40 0 L 0 0 0 40"
                        fill="none"
                        stroke="#F4F5F7"
                        strokeOpacity="0.038"
                        strokeWidth="0.75"
                      />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill={`url(#${patternId})`} opacity="0.55" />
                  <rect width="100%" height="100%" fill={`url(#${gridPatternId})`} />
                </svg>

                {/* Studio Lighting & Crimson Caliper Focal Glow */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_52%,rgba(244,245,247,0.055),rgba(5,5,7,0.88)_84%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_51%_54%,rgba(217,30,42,0.12),transparent_36%)]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 border border-white/10"
                />

                {/* Animated Engineering Composition Layer */}
                <div
                  ref={backContentRef}
                  className="relative z-10 h-full w-full will-change-transform"
                >
                  {/* DESKTOP ENGINEERING BOARD SVG CENTERPIECE & CALLOUT CONNECTORS */}
                  <svg
                    viewBox="0 0 960 660"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none hidden md:block absolute inset-0 w-full h-full"
                  >
                    {/* Corner Datum Crosshairs & Framing Ticks */}
                    <g stroke="#9CA3AF" strokeOpacity="0.32" strokeWidth="1">
                      <path d="M 28 72 H 44 M 36 64 V 80" />
                      <path d="M 916 72 H 932 M 924 64 V 80" />
                      <path d="M 28 588 H 44 M 36 580 V 596" />
                      <path d="M 916 588 H 932 M 924 580 V 596" />
                      {/* Center Axis Hairlines */}
                      <line x1="525" y1="92" x2="525" y2="578" strokeOpacity="0.12" strokeDasharray="3 6" />
                      <line x1="305" y1="365" x2="880" y2="365" strokeOpacity="0.12" strokeDasharray="3 6" />
                    </g>

                    {/* Ground Datum Line */}
                    <line
                      x1="280"
                      y1="544"
                      x2="860"
                      y2="544"
                      stroke="#F4F5F7"
                      strokeOpacity="0.16"
                      strokeWidth="1"
                    />

                    {/* Carbon-Cell Matrix Monocoque / Sill Cutaway Study (Upper-Left Structural Zone) */}
                    <g opacity="0.9">
                      <path
                        d="M 332 232 L 420 184 L 492 184 L 444 252 L 348 252 Z"
                        fill="#11141B"
                        fillOpacity="0.85"
                        stroke="#9CA3AF"
                        strokeOpacity="0.38"
                        strokeWidth="1"
                      />
                      <path
                        d="M 358 232 L 426 196 L 474 196 M 372 242 L 434 208 L 464 208"
                        stroke="#F4F5F7"
                        strokeOpacity="0.24"
                        strokeWidth="0.9"
                      />
                      <path
                        d="M 392 198 L 374 252 M 426 184 L 404 252 M 460 184 L 436 252"
                        stroke="#9CA3AF"
                        strokeOpacity="0.2"
                        strokeWidth="0.8"
                      />
                    </g>

                    {/* Front-Quarter Fender Arch, Aerodynamic Silhouette & Extraction Louvers */}
                    <g>
                      {/* Hood & Haunch Contour Sweep */}
                      <path
                        d="M 272 308 C 340 248, 435 198, 560 198 C 668 198, 760 232, 868 274"
                        stroke="#F4F5F7"
                        strokeOpacity="0.32"
                        strokeWidth="1.2"
                      />
                      {/* Wheel Arch Structural Cutout Arc */}
                      <path
                        d="M 318 408 C 334 252, 438 176, 548 182 C 668 188, 728 282, 738 408"
                        stroke="#9CA3AF"
                        strokeOpacity="0.45"
                        strokeWidth="1.4"
                      />
                      {/* Side Sill & Lower Rocker Line */}
                      <path
                        d="M 738 476 L 866 476"
                        stroke="#9CA3AF"
                        strokeOpacity="0.32"
                        strokeWidth="1"
                      />

                      {/* Fender Extraction Louver Channels */}
                      <g transform="translate(658 250)">
                        <path
                          d="M 10 38 L 38 16 L 62 16 L 34 38 Z"
                          fill="#141820"
                          stroke="#9CA3AF"
                          strokeOpacity="0.48"
                          strokeWidth="1"
                        />
                        <path
                          d="M 34 54 L 62 32 L 86 32 L 58 54 Z"
                          fill="#141820"
                          stroke="#9CA3AF"
                          strokeOpacity="0.48"
                          strokeWidth="1"
                        />
                        <path
                          d="M 58 70 L 86 48 L 110 48 L 82 70 Z"
                          fill="#141820"
                          stroke="#D91E2A"
                          strokeOpacity="0.72"
                          strokeWidth="1"
                        />
                        {/* Extraction Airflow Streamlines */}
                        <path
                          d="M 48 24 C 92 22, 134 28, 178 44"
                          stroke="#F4F5F7"
                          strokeOpacity="0.35"
                          strokeWidth="1"
                          strokeDasharray="4 4"
                        />
                        <path
                          d="M 72 41 C 116 40, 152 48, 192 64"
                          stroke="#D91E2A"
                          strokeOpacity="0.7"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M 96 58 C 134 58, 166 66, 200 82"
                          stroke="#9CA3AF"
                          strokeOpacity="0.28"
                          strokeWidth="1"
                          strokeDasharray="4 4"
                        />
                      </g>
                    </g>

                    {/* DOMINANT WHEEL, VENTILATED ROTOR & CRIMSON CALIPER ASSEMBLY (cx=525, cy=365) */}
                    <g transform="translate(525 365)">
                      {/* Outer Measurement & Tire Envelope */}
                      <circle r="196" stroke="#9CA3AF" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="3 7" />
                      <circle r="178" fill="#080A0E" fillOpacity="0.72" stroke="#9CA3AF" strokeOpacity="0.42" strokeWidth="1.5" />
                      <circle r="165" stroke="#1F2430" strokeWidth="1" />

                      {/* Forged Outer Rim Lip */}
                      <circle r="144" stroke="#F4F5F7" strokeOpacity="0.42" strokeWidth="2.2" />
                      <circle r="136" stroke="#9CA3AF" strokeOpacity="0.28" strokeWidth="1" />

                      {/* Ventilated Brake Rotor & Cooling Vanes */}
                      <circle r="112" fill="#0B0D12" stroke="#2D3340" strokeWidth="1.2" />
                      <circle r="96" stroke="#9CA3AF" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 5" />
                      <circle r="80" stroke="#9CA3AF" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 5" />
                      <circle r="64" stroke="#282E3A" strokeWidth="1" />

                      {/* Multi-Piston Crimson Brake Caliper (9–10 o'clock position) */}
                      <g transform="rotate(-14)">
                        <path
                          d="M -116 -44 C -126 -16, -126 16, -116 44 L -84 36 C -92 14, -92 -14, -84 -36 Z"
                          fill="#D91E2A"
                          fillOpacity="0.92"
                          stroke="#F4F5F7"
                          strokeOpacity="0.28"
                          strokeWidth="1"
                        />
                        <path
                          d="M -110 -32 C -117 -12, -117 12, -110 32"
                          stroke="#F4F5F7"
                          strokeOpacity="0.42"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                        />
                        <line x1="-102" y1="-16" x2="-92" y2="-14" stroke="#050507" strokeOpacity="0.65" strokeWidth="1.2" />
                        <line x1="-104" y1="0" x2="-93" y2="0" stroke="#050507" strokeOpacity="0.65" strokeWidth="1.2" />
                        <line x1="-102" y1="16" x2="-92" y2="14" stroke="#050507" strokeOpacity="0.65" strokeWidth="1.2" />
                      </g>

                      {/* Ten Sculpted Forged Spokes */}
                      {Array.from({ length: 10 }, (_, idx) => (
                        <g key={idx} transform={`rotate(${idx * 36})`}>
                          <path
                            d="M -6.2 -136 L 6.2 -136 L 3.8 -36 L -3.8 -36 Z"
                            fill="#161A22"
                            fillOpacity="0.88"
                            stroke="#9CA3AF"
                            strokeOpacity="0.35"
                            strokeWidth="0.9"
                          />
                          <line
                            x1="-4.2"
                            y1="-134"
                            x2="-2.2"
                            y2="-38"
                            stroke="#F4F5F7"
                            strokeOpacity="0.42"
                            strokeWidth="0.9"
                          />
                        </g>
                      ))}

                      {/* Center-Lock Hub Assembly */}
                      <circle r="35" fill="#101319" stroke="#9CA3AF" strokeOpacity="0.45" strokeWidth="1.4" />
                      <circle r="21" fill="#07080B" stroke="#D91E2A" strokeOpacity="0.9" strokeWidth="1.5" />
                      <circle r="7" fill="#F4F5F7" fillOpacity="0.72" />
                    </g>

                    {/* Technical Callout Leader Connectors */}
                    {/* 01 — Carbon-Cell Matrix Connector */}
                    <g>
                      <polyline
                        points="286,154 342,154 388,202"
                        stroke="#D91E2A"
                        strokeOpacity="0.8"
                        strokeWidth="1.1"
                      />
                      <circle cx="286" cy="154" r="2.5" fill="#D91E2A" />
                      <circle cx="388" cy="202" r="3" fill="#07080B" stroke="#D91E2A" strokeWidth="1.4" />
                    </g>

                    {/* 02 — Forged Ten-Spoke & Caliper Connector */}
                    <g>
                      <polyline
                        points="286,474 358,474 422,402"
                        stroke="#F4F5F7"
                        strokeOpacity="0.58"
                        strokeWidth="1.1"
                      />
                      <circle cx="286" cy="474" r="2.5" fill="#F4F5F7" />
                      <circle cx="422" cy="402" r="3" fill="#D91E2A" stroke="#F4F5F7" strokeWidth="1.2" />
                    </g>

                    {/* 03 — Fender Extraction Connector */}
                    <g>
                      <polyline
                        points="734,192 734,228 704,264"
                        stroke="#F4F5F7"
                        strokeOpacity="0.58"
                        strokeWidth="1.1"
                      />
                      <circle cx="734" cy="192" r="2.5" fill="#F4F5F7" />
                      <circle cx="704" cy="264" r="3" fill="#07080B" stroke="#D91E2A" strokeWidth="1.4" />
                    </g>
                  </svg>

                  {/* Editorial Engineering Board Overlay */}
                  <div className="relative h-full w-full p-3.5 sm:p-5 md:p-8 flex flex-col justify-between">
                    {/* Top Identification Bar */}
                    <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2 md:pb-3">
                      <span className="font-mono text-[10px] md:text-[11px] tracking-[0.16em] uppercase text-[#9CA3AF]">
                        02 · ENGINEERING BOARD
                      </span>
                      <span className="hidden lg:inline font-mono text-[10px] tracking-[0.18em] uppercase text-[#6B7280]">
                        FRONT-QUARTER STUDY // ARCHITECTURAL PLATE
                      </span>
                      <span className="inline-flex items-center gap-2 font-mono text-[10px] md:text-[11px] tracking-[0.16em] uppercase text-[#F4F5F7]">
                        <span aria-hidden="true" className="h-1.5 w-1.5 bg-[#D91E2A]" />
                        APEX R-01 // CONCEPT
                      </span>
                    </div>

                    {/* MOBILE & SMALL TABLET (< md): Balanced Two-Column Board with Dominant Illustration */}
                    <div className="md:hidden my-auto py-2 grid grid-cols-[1.15fr_0.85fr] gap-2.5 sm:gap-4 items-center min-h-0">
                      <dl className="space-y-2 sm:space-y-3 min-w-0">
                        <div className="border-l border-[#D91E2A]/85 pl-2.5 sm:pl-3">
                          <dt className="font-display text-[13px] sm:text-base font-semibold tracking-[0.04em] text-[#F4F5F7] leading-tight">
                            01 — Carbon-Cell Matrix
                          </dt>
                          <dd className="mt-0.5 text-[10px] sm:text-xs text-[#9CA3AF] leading-snug">
                            Woven carbon-inspired composite surface study.
                          </dd>
                        </div>

                        <div className="border-l border-white/30 pl-2.5 sm:pl-3">
                          <dt className="font-display text-[13px] sm:text-base font-semibold tracking-[0.04em] text-[#F4F5F7] leading-tight">
                            02 — Forged Ten-Spoke
                          </dt>
                          <dd className="mt-0.5 text-[10px] sm:text-xs text-[#9CA3AF] leading-snug">
                            Radial forged spoke and crimson caliper visual study.
                          </dd>
                        </div>

                        <div className="border-l border-white/30 pl-2.5 sm:pl-3">
                          <dt className="font-display text-[13px] sm:text-base font-semibold tracking-[0.04em] text-[#F4F5F7] leading-tight">
                            03 — Fender Extraction
                          </dt>
                          <dd className="mt-0.5 text-[10px] sm:text-xs text-[#9CA3AF] leading-snug">
                            Front-quarter aerodynamic relief channel study.
                          </dd>
                        </div>
                      </dl>

                      {/* Mobile Inline Technical Illustration (Wheel, Caliper & Extraction Study) */}
                      <div className="relative flex items-center justify-center w-full h-full max-h-[210px] sm:max-h-[250px]">
                        <svg
                          viewBox="0 0 260 260"
                          fill="none"
                          aria-hidden="true"
                          className="w-full h-full max-w-[205px] sm:max-w-[240px]"
                        >
                          {/* Upper Fender Arch & Extraction Louvers */}
                          <path
                            d="M 22 108 C 46 42, 108 18, 166 28 C 204 34, 232 54, 248 76"
                            stroke="#F4F5F7"
                            strokeOpacity="0.34"
                            strokeWidth="1.2"
                          />
                          <path
                            d="M 188 46 L 210 34 L 226 34 L 204 46 Z M 202 60 L 224 48 L 240 48 L 218 60 Z"
                            fill="#141820"
                            stroke="#D91E2A"
                            strokeOpacity="0.68"
                            strokeWidth="0.9"
                          />

                          {/* Forged Wheel & Brake Rotor */}
                          <g transform="translate(124 144)">
                            <circle r="92" stroke="#9CA3AF" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="3 5" />
                            <circle r="82" fill="#080A0E" fillOpacity="0.72" stroke="#9CA3AF" strokeOpacity="0.45" strokeWidth="1.3" />
                            <circle r="67" stroke="#F4F5F7" strokeOpacity="0.45" strokeWidth="1.8" />
                            <circle r="52" fill="#0B0D12" stroke="#2D3340" strokeWidth="1.1" />
                            <circle r="41" stroke="#9CA3AF" strokeOpacity="0.24" strokeWidth="1" strokeDasharray="2 4" />

                            {/* Crimson Brake Caliper */}
                            <g transform="rotate(-14)">
                              <path
                                d="M -54 -22 C -60 -8, -60 8, -54 22 L -39 18 C -43 7, -43 -7, -39 -18 Z"
                                fill="#D91E2A"
                                stroke="#F4F5F7"
                                strokeOpacity="0.3"
                                strokeWidth="0.9"
                              />
                            </g>

                            {/* Ten Forged Spokes */}
                            {Array.from({ length: 10 }, (_, idx) => (
                              <g key={idx} transform={`rotate(${idx * 36})`}>
                                <path
                                  d="M -3.2 -64 L 3.2 -64 L 2 -18 L -2 -18 Z"
                                  fill="#161A22"
                                  stroke="#9CA3AF"
                                  strokeOpacity="0.38"
                                  strokeWidth="0.8"
                                />
                              </g>
                            ))}

                            <circle r="17" fill="#101319" stroke="#9CA3AF" strokeOpacity="0.45" strokeWidth="1.2" />
                            <circle r="10" fill="#07080B" stroke="#D91E2A" strokeWidth="1.3" />
                            <circle r="3.5" fill="#F4F5F7" fillOpacity="0.75" />
                          </g>
                        </svg>
                      </div>
                    </div>

                    {/* DESKTOP (>= md): Positioned Callouts Linked to Centerpiece Illustration */}
                    <dl className="hidden md:block relative flex-1 min-h-0">
                      {/* 01 — Carbon-Cell Matrix (Top-Left) */}
                      <div className="absolute top-[11%] left-[1.5%] max-w-[235px] border-l border-[#D91E2A]/85 pl-3.5">
                        <dt className="font-display text-base lg:text-lg font-semibold tracking-[0.04em] text-[#F4F5F7] leading-tight">
                          01 — Carbon-Cell Matrix
                        </dt>
                        <dd className="mt-1 text-xs text-[#9CA3AF] leading-snug">
                          Woven carbon-inspired composite surface study.
                        </dd>
                      </div>

                      {/* 02 — Forged Ten-Spoke (Bottom-Left) */}
                      <div className="absolute bottom-[13%] left-[1.5%] max-w-[235px] border-l border-white/30 pl-3.5">
                        <dt className="font-display text-base lg:text-lg font-semibold tracking-[0.04em] text-[#F4F5F7] leading-tight">
                          02 — Forged Ten-Spoke
                        </dt>
                        <dd className="mt-1 text-xs text-[#9CA3AF] leading-snug">
                          Radial forged spoke and crimson caliper visual study.
                        </dd>
                      </div>

                      {/* 03 — Fender Extraction (Top-Right) */}
                      <div className="absolute top-[11%] right-[1.5%] max-w-[225px] text-right border-r border-white/30 pr-3.5">
                        <dt className="font-display text-base lg:text-lg font-semibold tracking-[0.04em] text-[#F4F5F7] leading-tight">
                          03 — Fender Extraction
                        </dt>
                        <dd className="mt-1 text-xs text-[#9CA3AF] leading-snug">
                          Front-quarter aerodynamic relief channel study.
                        </dd>
                      </div>
                    </dl>

                    {/* Bottom Disclaimer & Technical Datum Bar */}
                    <div className="border-t border-white/10 pt-2 md:pt-3 flex items-center justify-between gap-4">
                      <p className="font-mono text-[9px] sm:text-[10px] md:text-[11px] tracking-[0.11em] md:tracking-[0.14em] uppercase text-[#9CA3AF]">
                        CONCEPTUAL STUDY — NON-PRODUCTION SPECIFICATIONS
                      </p>
                      <span className="hidden md:inline font-mono text-[10px] tracking-[0.16em] uppercase text-[#6B7280]">
                        LAYER 02 // VECTOR ASSEMBLY
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Restrained Studio Specular Sheen Sweep During Desktop Flip (clipped inside leaf wrapper) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 overflow-hidden [transform:translateZ(1px)]"
              >
                <div
                  ref={sheenRef}
                  className="absolute inset-0 opacity-0 bg-[linear-gradient(110deg,transparent_25%,rgba(244,245,247,0.22)_50%,transparent_75%)]"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
