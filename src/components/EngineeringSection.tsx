import { useEffect, useId, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WHEEL_MACRO_URL } from '../data/sequenceConfig';

gsap.registerPlugin(ScrollTrigger);

type SubsystemId = 'monocoque' | 'forged' | 'extraction';

interface SubsystemSpec {
  id: SubsystemId;
  index: string;
  label: string;
  detail: string;
  summary: string;
  origin: string;
  scaleClass: string;
  reticle: { cx: number; cy: number; labelX: number; labelY: number; tag: string };
}

const SUBSYSTEMS: SubsystemSpec[] = [
  {
    id: 'monocoque',
    index: '01',
    label: 'Carbon Monocoque',
    detail: 'Exposed weave front splitter & intake shroud',
    summary:
      'Directional carbon-fiber layup shaping the lower splitter plane and sculpted side intake frame.',
    origin: '18% 76%',
    scaleClass: 'scale-[1.24]',
    reticle: { cx: 205, cy: 525, labelX: 255, labelY: 472, tag: 'CARBON WEAVE' },
  },
  {
    id: 'forged',
    index: '02',
    label: 'Forged Ten-Spoke',
    detail: 'Titanium-finish wheel, drilled rotor & crimson caliper',
    summary:
      'Lightweight ten-spoke forged geometry framing cross-drilled ventilation discs and multi-piston crimson calipers.',
    origin: '50% 56%',
    scaleClass: 'scale-[1.06]',
    reticle: { cx: 495, cy: 412, labelX: 552, labelY: 348, tag: '10-SPOKE FORGED' },
  },
  {
    id: 'extraction',
    index: '03',
    label: 'Fender Extraction',
    detail: 'Front-quarter aerodynamic pressure outlet',
    summary:
      'Recessed carbon louver behind the wheel arch evacuating high-pressure wheel-well turbulence along the sill.',
    origin: '76% 42%',
    scaleClass: 'scale-[1.24]',
    reticle: { cx: 688, cy: 312, labelX: 540, labelY: 252, tag: 'AIR EXTRACTION' },
  },
];

export function EngineeringSection() {
  const patternId = useId();
  const gridPatternId = useId();
  const specPlateId = useId();

  const sectionRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const stageRevealRef = useRef<HTMLDivElement>(null);
  const flipCardRef = useRef<HTMLDivElement>(null);
  const frontFaceRef = useRef<HTMLDivElement>(null);
  const backFaceRef = useRef<HTMLDivElement>(null);
  const backContentRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const flipTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const isSpecViewRef = useRef(false);
  const hasMountedFlipRef = useRef(false);

  const [activeSubsystem, setActiveSubsystem] = useState<SubsystemId>('forged');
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

  // Scroll-linked entrance of copy & macro stage
  useEffect(() => {
    const section = sectionRef.current;
    const copy = copyRef.current;
    const stageReveal = stageRevealRef.current;
    if (!section || !copy || !stageReveal) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(copy, { y: 0, opacity: 1 });
        gsap.set(stageReveal, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, y: 0 });
        return;
      }

      const mm = gsap.matchMedia();

      const setupEntrance = (isDesktop: boolean) => {
        gsap.set(copy, { y: isDesktop ? 12 : 8, opacity: 0.85 });
        gsap.set(stageReveal, {
          clipPath: isDesktop ? 'inset(4% 0% 4% 4%)' : 'inset(3% 0% 3% 0%)',
          opacity: 0.72,
          y: isDesktop ? 10 : 6,
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 88%',
            end: 'bottom 84%',
            scrub: isDesktop ? 0.5 : 0.4,
            invalidateOnRefresh: true,
          },
        });

        tl.to(
          stageReveal,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            y: 0,
            ease: 'none',
            duration: 0.6,
          },
          0.04
        ).to(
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

      mm.add('(min-width: 768px)', () => setupEntrance(true));
      mm.add('(max-width: 767px)', () => setupEntrance(false));

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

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
        gsap.set(flipCard, { clearProps: 'transformStyle', rotateY: 0, scale: 1, z: 0 });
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
        gsap.set(flipCard, { clearProps: 'transformStyle', rotateY: 0, scale: 1, z: 0 });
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

    if (prevIsSpecView === isSpecView) return;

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
          duration: 0.9,
          ease: 'power3.inOut',
          onUpdate: syncFaceVisibility,
        },
        0
      )
        .to(flipCard, { z: -36, scale: 0.97, duration: 0.45, ease: 'power2.in' }, 0)
        .to(flipCard, { z: 0, scale: 1, duration: 0.45, ease: 'power2.out' }, 0.45)
        .fromTo(
          sheen,
          { xPercent: -90, opacity: 0 },
          { xPercent: 90, opacity: 0.2, duration: 0.45, ease: 'power1.in' },
          0.1
        )
        .to(sheen, { opacity: 0, duration: 0.32, ease: 'power1.out' }, 0.5);

      flipTimelineRef.current = tl;
    } else {
      const outgoing = showBack ? frontFace : backFace;
      const incoming = showBack ? backFace : frontFace;
      const exitX = showBack ? -24 : 24;
      const enterX = showBack ? 24 : -24;
      const enterClip = showBack ? 'inset(0% 0% 0% 100%)' : 'inset(0% 100% 0% 0%)';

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

      gsap.set(outgoing, { visibility: 'visible', pointerEvents: 'none', clipPath: 'none' });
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

      tl.to(outgoing, { opacity: 0, x: exitX, scale: 0.97, duration: 0.3, ease: 'power2.inOut' }, 0).to(
        incoming,
        { opacity: 1, x: 0, scale: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.48, ease: 'power3.out' },
        0.12
      );

      if (showBack && backContent) {
        tl.to(backContent, { opacity: 1, scale: 1, y: 0, duration: 0.4, ease: 'power2.out' }, 0.2);
      }

      flipTimelineRef.current = tl;
    }
  }, [isSpecView, prefersReducedMotion]);

  const currentSubsystem =
    SUBSYSTEMS.find((s) => s.id === activeSubsystem) ?? SUBSYSTEMS[1];

  const handleSelectSubsystem = (id: SubsystemId) => {
    setActiveSubsystem(id);
    if (isSpecView) {
      setIsSpecView(false);
    }
  };

  const transitionClass = prefersReducedMotion
    ? 'transition-none'
    : 'transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]';

  return (
    <section
      id="engineering"
      ref={sectionRef}
      aria-labelledby="engineering-heading"
      className="apex-section"
    >
      <div aria-hidden="true" className="apex-hairline" />

      <div className="apex-shell flex flex-col md:flex-row md:items-center gap-8 md:gap-10 lg:gap-14">
        {/* Left Editorial + Interactive Subsystem Selector */}
        <div
          ref={copyRef}
          className="relative z-20 w-full md:w-[40%] lg:w-[35%] xl:w-[33%] shrink-0 will-change-transform"
        >
          <p className="apex-eyebrow">02. Engineering Architecture</p>

          <h2
            id="engineering-heading"
            className="mt-3 apex-heading text-[1.875rem] sm:text-[2.125rem] md:text-[2.375rem] lg:text-[3rem] xl:text-[3.5rem]"
          >
            Carbon Mass. Forged Poise.
          </h2>

          <p className="mt-4 max-w-[38ch] text-sm sm:text-[15px] lg:text-base leading-[1.6] text-[#D1D5DB]">
            Inspect three front-quarter subsystems across the macro assembly, or
            flip to the technical board for full structural geometry.
          </p>

          {/* Interactive 3-Subsystem Camera Focus Selector */}
          <div
            role="group"
            aria-label="Inspect engineering subsystems"
            className="mt-6 border-t border-white/[0.08] divide-y divide-white/[0.08] max-w-[38ch]"
          >
            {SUBSYSTEMS.map((item) => {
              const isSelected = activeSubsystem === item.id && !isSpecView;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => handleSelectSubsystem(item.id)}
                  className={`w-full min-h-[44px] py-3.5 text-left flex items-baseline justify-between gap-4 cursor-pointer transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91E2A] ${
                    isSelected ? 'text-[#F4F5F7]' : 'text-[#B4BAC5] hover:text-[#F4F5F7]'
                  }`}
                >
                  <span className="inline-flex items-baseline gap-3 shrink-0">
                    <span
                      className={`font-mono text-xs tabular-nums tracking-[0.08em] ${
                        isSelected ? 'text-[#D91E2A]' : 'text-[#9CA3AF]'
                      }`}
                    >
                      {item.index}
                    </span>
                    <span className="text-sm font-medium tracking-[0.01em]">
                      {item.label}
                    </span>
                  </span>
                  <span className="text-xs text-[#9CA3AF] text-right truncate">
                    {item.detail}
                  </span>
                </button>
              );
            })}
          </div>

          <p
            aria-live="polite"
            className="mt-4 min-h-[2.75rem] max-w-[38ch] text-xs leading-relaxed text-[#B4BAC5]"
          >
            {isSpecView
              ? 'Architectural vector study detailing the carbon-cell monocoque, ten-spoke hub, and fender louver channels.'
              : currentSubsystem.summary}
          </p>

          {/* Desktop Board Toggle CTA */}
          <div className="hidden md:block mt-5">
            <button
              type="button"
              aria-pressed={isSpecView}
              aria-controls={specPlateId}
              onClick={() => setIsSpecView((prev) => !prev)}
              className={`inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 border text-xs font-medium tracking-[0.08em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              } ${
                isSpecView
                  ? 'border-[#D91E2A]/80 bg-[#D91E2A]/12 text-[#F4F5F7]'
                  : 'border-white/20 bg-[#0B0C0F]/70 hover:border-white/45 hover:bg-[#0B0C0F] text-[#F4F5F7]'
              }`}
            >
              {isSpecView ? 'Macro Studio View' : 'Technical Spec Board'}
            </button>
          </div>
        </div>

        {/* Right Interactive Macro & 3D Spec Board Stage */}
        <div className="relative -mx-5 w-[calc(100%+2.5rem)] md:mx-0 md:w-[60%] lg:w-[65%] xl:w-[67%] min-w-0">
          <div
            ref={stageRevealRef}
            className="relative w-full will-change-[clip-path,opacity,transform]"
          >
            {/* Perspective container (no overflow-hidden here to preserve 3D context) */}
            <div
              id={specPlateId}
              className="relative w-full h-[360px] sm:h-[420px] md:h-auto md:aspect-[4/3] md:[perspective:1400px]"
            >
              {/* 3D Flip Card Wrapper */}
              <div
                ref={flipCardRef}
                className="relative w-full h-full will-change-transform"
              >
                {/* FRONT FACE — Macro Photography + Interactive Reticle Focus */}
                <div
                  ref={frontFaceRef}
                  aria-hidden={isSpecView}
                  className="absolute inset-0 overflow-hidden bg-[#08090C] ring-1 ring-inset ring-white/[0.06] md:bg-transparent md:ring-0 [backface-visibility:hidden]"
                >
                  <div className="relative w-full h-full md:[mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.42)_5%,rgba(0,0,0,0.86)_11%,black_17%,black_94%,rgba(0,0,0,0.72)_98%,transparent_100%)] md:[-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.42)_5%,rgba(0,0,0,0.86)_11%,black_17%,black_94%,rgba(0,0,0,0.72)_98%,transparent_100%)]">
                    <div className="relative w-full h-full md:[mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.7)_4%,black_10%,black_92%,rgba(0,0,0,0.7)_97%,transparent_100%)] md:[-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.7)_4%,black_10%,black_92%,rgba(0,0,0,0.7)_97%,transparent_100%)]">
                      {/* Macro image with subsystem camera focus */}
                      <div
                        style={{ transformOrigin: currentSubsystem.origin }}
                        className={`w-full h-full will-change-transform ${transitionClass} ${currentSubsystem.scaleClass}`}
                      >
                        {!imgFailed ? (
                          <img
                            src={WHEEL_MACRO_URL}
                            alt="Macro studio photograph of the APEX R-01 front ten-spoke forged wheel, perforated brake rotor, crimson caliper, exposed carbon-fiber front splitter, and fender air outlet"
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            decoding="async"
                            onError={() => setImgFailed(true)}
                            className="w-full h-full object-cover select-none block"
                          />
                        ) : (
                          <div
                            role="img"
                            aria-label="APEX R-01 wheel and carbon macro fallback"
                            className="w-full h-full bg-[radial-gradient(ellipse_at_50%_54%,rgba(72,78,92,0.38),#0B0C0F_70%,#050507)]"
                          />
                        )}
                      </div>

                      {/* Subtle dark studio edge integration */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/50 via-transparent to-[#050507]/20"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/55 via-transparent to-[#050507]/45"
                      />

                      {/* Vector Reticle Pinpointing Active Subsystem */}
                      <svg
                        viewBox="0 0 1000 750"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 w-full h-full"
                      >
                        <circle
                          cx={currentSubsystem.reticle.cx}
                          cy={currentSubsystem.reticle.cy}
                          r="22"
                          stroke="#F4F5F7"
                          strokeOpacity="0.45"
                          strokeWidth="1"
                          strokeDasharray="4 4"
                        />
                        <circle
                          cx={currentSubsystem.reticle.cx}
                          cy={currentSubsystem.reticle.cy}
                          r="4"
                          fill="#D91E2A"
                          stroke="#F4F5F7"
                          strokeWidth="1.2"
                        />
                        <polyline
                          points={`${currentSubsystem.reticle.cx},${currentSubsystem.reticle.cy} ${currentSubsystem.reticle.labelX},${currentSubsystem.reticle.labelY}`}
                          stroke="#F4F5F7"
                          strokeOpacity="0.65"
                          strokeWidth="1"
                        />
                        <text
                          x={currentSubsystem.reticle.labelX + (currentSubsystem.reticle.labelX > currentSubsystem.reticle.cx ? 8 : -8)}
                          y={currentSubsystem.reticle.labelY + 4}
                          textAnchor={currentSubsystem.reticle.labelX > currentSubsystem.reticle.cx ? 'start' : 'end'}
                          fill="#F4F5F7"
                          fontSize="14"
                          fontFamily="JetBrains Mono, monospace"
                          letterSpacing="1.8"
                        >
                          {currentSubsystem.reticle.tag}
                        </text>
                      </svg>
                    </div>
                  </div>
                </div>

                {/* BACK FACE — Automotive Engineering Board */}
                <div
                  ref={backFaceRef}
                  aria-hidden={!isSpecView}
                  className="absolute inset-0 overflow-hidden bg-[#07080B] [backface-visibility:hidden]"
                >
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 w-full h-full block opacity-75"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
                        <rect width="12" height="12" fill="#0B0C0F" />
                        <path d="M0 0h6v6H0zM6 6h6v6H6z" fill="#14161B" />
                        <path d="M0 6l6-6M6 12l6-6" stroke="#1E222B" strokeWidth="0.75" strokeOpacity="0.65" />
                      </pattern>
                      <pattern id={gridPatternId} width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#F4F5F7" strokeOpacity="0.04" strokeWidth="0.75" />
                      </pattern>
                    </defs>
                    <rect width="100%" height="100%" fill={`url(#${patternId})`} opacity="0.55" />
                    <rect width="100%" height="100%" fill={`url(#${gridPatternId})`} />
                  </svg>

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_55%_52%,rgba(244,245,247,0.055),rgba(5,5,7,0.88)_84%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 border border-white/10"
                  />

                  <div
                    ref={backContentRef}
                    className="relative z-10 h-full w-full will-change-transform"
                  >
                    {/* Desktop Technical Schematic SVG */}
                    <svg
                      viewBox="0 0 960 720"
                      fill="none"
                      aria-hidden="true"
                      className="pointer-events-none hidden md:block absolute inset-0 w-full h-full"
                    >
                      <g stroke="#9CA3AF" strokeOpacity="0.32" strokeWidth="1">
                        <path d="M 28 72 H 44 M 36 64 V 80" />
                        <path d="M 916 72 H 932 M 924 64 V 80" />
                        <path d="M 28 648 H 44 M 36 640 V 656" />
                        <path d="M 916 648 H 932 M 924 640 V 656" />
                        <line x1="510" y1="100" x2="510" y2="610" strokeOpacity="0.12" strokeDasharray="3 6" />
                        <line x1="280" y1="390" x2="880" y2="390" strokeOpacity="0.12" strokeDasharray="3 6" />
                      </g>

                      <line x1="270" y1="584" x2="860" y2="584" stroke="#F4F5F7" strokeOpacity="0.16" strokeWidth="1" />

                      {/* Carbon-Cell Cutaway */}
                      <g opacity="0.9">
                        <path d="M 322 252 L 410 204 L 482 204 L 434 272 L 338 272 Z" fill="#11141B" fillOpacity="0.85" stroke="#9CA3AF" strokeOpacity="0.38" strokeWidth="1" />
                        <path d="M 348 252 L 416 216 L 464 216 M 362 262 L 424 228 L 454 228" stroke="#F4F5F7" strokeOpacity="0.24" strokeWidth="0.9" />
                      </g>

                      {/* Wheel Arch & Louvers */}
                      <path d="M 262 328 C 330 268, 425 218, 550 218 C 658 218, 750 252, 858 294" stroke="#F4F5F7" strokeOpacity="0.32" strokeWidth="1.2" />
                      <path d="M 308 428 C 324 272, 428 196, 538 202 C 658 208, 718 302, 728 428" stroke="#9CA3AF" strokeOpacity="0.45" strokeWidth="1.4" />
                      <g transform="translate(648 270)">
                        <path d="M 10 38 L 38 16 L 62 16 L 34 38 Z" fill="#141820" stroke="#9CA3AF" strokeOpacity="0.48" strokeWidth="1" />
                        <path d="M 34 54 L 62 32 L 86 32 L 58 54 Z" fill="#141820" stroke="#9CA3AF" strokeOpacity="0.48" strokeWidth="1" />
                        <path d="M 58 70 L 86 48 L 110 48 L 82 70 Z" fill="#141820" stroke="#D91E2A" strokeOpacity="0.72" strokeWidth="1" />
                        <path d="M 72 41 C 116 40, 152 48, 192 64" stroke="#D91E2A" strokeOpacity="0.7" strokeWidth="1.2" />
                      </g>

                      {/* Dominant Wheel Assembly */}
                      <g transform="translate(510 390)">
                        <circle r="196" stroke="#9CA3AF" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="3 7" />
                        <circle r="178" fill="#080A0E" fillOpacity="0.72" stroke="#9CA3AF" strokeOpacity="0.42" strokeWidth="1.5" />
                        <circle r="144" stroke="#F4F5F7" strokeOpacity="0.42" strokeWidth="2.2" />
                        <circle r="112" fill="#0B0D12" stroke="#2D3340" strokeWidth="1.2" />
                        <circle r="92" stroke="#9CA3AF" strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 5" />
                        <g transform="rotate(-14)">
                          <path d="M -116 -44 C -126 -16, -126 16, -116 44 L -84 36 C -92 14, -92 -14, -84 -36 Z" fill="#D91E2A" fillOpacity="0.92" stroke="#F4F5F7" strokeOpacity="0.28" strokeWidth="1" />
                        </g>
                        {Array.from({ length: 10 }, (_, idx) => (
                          <g key={idx} transform={`rotate(${idx * 36})`}>
                            <path d="M -6.2 -136 L 6.2 -136 L 3.8 -36 L -3.8 -36 Z" fill="#161A22" fillOpacity="0.88" stroke="#9CA3AF" strokeOpacity="0.35" strokeWidth="0.9" />
                          </g>
                        ))}
                        <circle r="35" fill="#101319" stroke="#9CA3AF" strokeOpacity="0.45" strokeWidth="1.4" />
                        <circle r="21" fill="#07080B" stroke="#D91E2A" strokeOpacity="0.9" strokeWidth="1.5" />
                      </g>

                      {/* Callout Leader Connectors */}
                      <polyline points="276,174 332,174 378,222" stroke="#D91E2A" strokeOpacity="0.8" strokeWidth="1.1" />
                      <circle cx="276" cy="174" r="2.5" fill="#D91E2A" />
                      <polyline points="276,504 348,504 412,432" stroke="#F4F5F7" strokeOpacity="0.58" strokeWidth="1.1" />
                      <circle cx="276" cy="504" r="2.5" fill="#F4F5F7" />
                      <polyline points="724,212 724,248 694,284" stroke="#F4F5F7" strokeOpacity="0.58" strokeWidth="1.1" />
                      <circle cx="724" cy="212" r="2.5" fill="#F4F5F7" />
                    </svg>

                    {/* Editorial Engineering Board Overlay */}
                    <div className="relative h-full w-full p-4 sm:p-5 md:p-8 flex flex-col justify-between gap-3">
                      <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-2.5 md:pb-3">
                        <span className="font-mono text-[11px] tracking-[0.14em] text-[#B4BAC5]">
                          02 · Engineering Board
                        </span>
                        <span className="font-mono text-[11px] tracking-[0.14em] text-[#F4F5F7]">
                          APEX R-01 · Concept
                        </span>
                      </div>

                      {/* Mobile Stack */}
                      <div className="md:hidden my-auto flex flex-col sm:grid sm:grid-cols-[0.85fr_1.15fr] gap-4 items-center min-h-0">
                        <div className="relative flex items-center justify-center w-full max-h-[145px] sm:max-h-[200px]">
                          <svg viewBox="0 0 260 260" fill="none" aria-hidden="true" className="h-[140px] sm:h-[195px] w-auto">
                            <path d="M 22 108 C 46 42, 108 18, 166 28 C 204 34, 232 54, 248 76" stroke="#F4F5F7" strokeOpacity="0.34" strokeWidth="1.2" />
                            <g transform="translate(124 144)">
                              <circle r="82" fill="#080A0E" fillOpacity="0.72" stroke="#9CA3AF" strokeOpacity="0.45" strokeWidth="1.3" />
                              <circle r="67" stroke="#F4F5F7" strokeOpacity="0.45" strokeWidth="1.8" />
                              <g transform="rotate(-14)">
                                <path d="M -54 -22 C -60 -8, -60 8, -54 22 L -39 18 C -43 7, -43 -7, -39 -18 Z" fill="#D91E2A" />
                              </g>
                              {Array.from({ length: 10 }, (_, idx) => (
                                <g key={idx} transform={`rotate(${idx * 36})`}>
                                  <path d="M -3.2 -64 L 3.2 -64 L 2 -18 L -2 -18 Z" fill="#161A22" stroke="#9CA3AF" strokeOpacity="0.38" strokeWidth="0.8" />
                                </g>
                              ))}
                              <circle r="10" fill="#07080B" stroke="#D91E2A" strokeWidth="1.3" />
                            </g>
                          </svg>
                        </div>

                        <dl className="w-full space-y-2.5 min-w-0">
                          {SUBSYSTEMS.map((item) => (
                            <div key={item.id} className="border-t border-white/15 pt-2">
                              <dt className="font-display text-sm font-semibold tracking-[0.03em] text-[#F4F5F7] leading-tight">
                                {item.index}. {item.label}
                              </dt>
                              <dd className="mt-0.5 text-xs text-[#B4BAC5] leading-snug">
                                {item.detail}
                              </dd>
                            </div>
                          ))}
                        </dl>
                      </div>

                      {/* Desktop Callouts */}
                      <dl className="hidden md:block relative flex-1 min-h-0">
                        <div className="absolute top-[11%] left-[1.5%] max-w-[230px] border-t border-[#D91E2A]/75 pt-2">
                          <dt className="font-display text-base lg:text-lg font-semibold tracking-[0.03em] text-[#F4F5F7] leading-tight">
                            01. Carbon Monocoque
                          </dt>
                          <dd className="mt-1 text-xs text-[#B4BAC5] leading-snug">
                            Directional composite weave and splitter geometry.
                          </dd>
                        </div>

                        <div className="absolute bottom-[13%] left-[1.5%] max-w-[230px] border-t border-white/25 pt-2">
                          <dt className="font-display text-base lg:text-lg font-semibold tracking-[0.03em] text-[#F4F5F7] leading-tight">
                            02. Forged Ten-Spoke
                          </dt>
                          <dd className="mt-1 text-xs text-[#B4BAC5] leading-snug">
                            Radial forged spokes with crimson brake caliper.
                          </dd>
                        </div>

                        <div className="absolute top-[11%] right-[1.5%] max-w-[220px] text-right border-t border-white/25 pt-2">
                          <dt className="font-display text-base lg:text-lg font-semibold tracking-[0.03em] text-[#F4F5F7] leading-tight">
                            03. Fender Extraction
                          </dt>
                          <dd className="mt-1 text-xs text-[#B4BAC5] leading-snug">
                            Front-quarter aerodynamic side outlet channel.
                          </dd>
                        </div>
                      </dl>

                      <div className="border-t border-white/10 pt-2.5 md:pt-3 flex items-center justify-between gap-4">
                        <p className="font-mono text-[11px] tracking-[0.1em] text-[#B4BAC5]">
                          Architectural Plate · Front-Quarter
                        </p>
                        <span className="hidden md:inline font-mono text-[11px] tracking-[0.12em] text-[#9CA3AF]">
                          Visual Concept
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Specular Sweep During Desktop Flip */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden [transform:translateZ(1px)]"
                >
                  <div
                    ref={sheenRef}
                    className="absolute inset-0 opacity-0 bg-[linear-gradient(110deg,transparent_25%,rgba(244,245,247,0.2)_50%,transparent_75%)]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Mobile Board Toggle CTA */}
          <div className="md:hidden px-5 mt-4 flex items-center justify-between gap-4">
            <button
              type="button"
              aria-pressed={isSpecView}
              aria-controls={specPlateId}
              onClick={() => setIsSpecView((prev) => !prev)}
              className={`inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 border text-xs font-medium tracking-[0.08em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              } ${
                isSpecView
                  ? 'border-[#D91E2A]/80 bg-[#D91E2A]/12 text-[#F4F5F7]'
                  : 'border-white/20 bg-[#0B0C0F]/70 text-[#F4F5F7]'
              }`}
            >
              {isSpecView ? 'Macro Studio View' : 'Technical Spec Board'}
            </button>
            <span className="font-mono text-[11px] tracking-[0.1em] text-[#B4BAC5]">
              {isSpecView ? 'Board View' : 'Macro View'}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
