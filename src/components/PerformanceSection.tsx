import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MASTER_PLATE_URL } from '../data/sequenceConfig';

gsap.registerPlugin(ScrollTrigger);

type PerformanceMode = 'grand-touring' | 'track-focus';

const MODE_NOTES: Record<PerformanceMode, string> = {
  'grand-touring': 'Active framing: Grand Touring — wide ambient balance',
  'track-focus': 'Active framing: Track Focus — closer crimson-lit stance',
};

const DESKTOP_LIQUID_MEDIA_QUERY =
  '(min-width: 768px) and (any-hover: hover) and (any-pointer: fine)';

const LIQUID_MASK_IMAGE = [
  'radial-gradient(calc(var(--lr1x, 168) * 1px) calc(var(--lr1y, 168) * 1px) at calc(var(--lx1, -999) * 1px) calc(var(--ly1, -999) * 1px), rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0.96) 38%, rgba(0, 0, 0, 0.58) 66%, rgba(0, 0, 0, 0.16) 86%, transparent 100%)',
  'radial-gradient(calc(var(--lr2x, 128) * 1px) calc(var(--lr2y, 128) * 1px) at calc(var(--lx2, -999) * 1px) calc(var(--ly2, -999) * 1px), rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0.56) 44%, rgba(0, 0, 0, 0.14) 76%, transparent 100%)',
  'radial-gradient(calc(var(--lr3x, 92) * 1px) calc(var(--lr3y, 92) * 1px) at calc(var(--lx3, -999) * 1px) calc(var(--ly3, -999) * 1px), rgba(0, 0, 0, 0.68) 0%, rgba(0, 0, 0, 0.30) 50%, transparent 100%)',
].join(', ');

const LIQUID_OPTICAL_SHEEN_STYLE = {
  backgroundImage: [
    'radial-gradient(ellipse 185px 96px at calc(var(--lx1, -999) * 1px) calc(var(--ly1, -999) * 1px), rgba(226, 232, 240, 0.16) 0%, rgba(244, 245, 247, 0.06) 45%, transparent 82%)',
    'radial-gradient(ellipse 128px 70px at calc(var(--lx2, -999) * 1px) calc(var(--ly2, -999) * 1px), rgba(217, 30, 42, 0.14) 0%, rgba(217, 30, 42, 0.04) 48%, transparent 80%)',
  ].join(', '),
} as const;

const LIQUID_LAYER_STYLE = {
  opacity: 0,
  visibility: 'hidden',
  maskImage: LIQUID_MASK_IMAGE,
  WebkitMaskImage: LIQUID_MASK_IMAGE,
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
} as const;

export function PerformanceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const stageClipRef = useRef<HTMLDivElement>(null);
  const panLayerRef = useRef<HTMLDivElement>(null);
  const revealLayerRef = useRef<HTMLDivElement>(null);
  const revealPanRef = useRef<HTMLDivElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);

  const [mode, setMode] = useState<PerformanceMode>('grand-touring');
  const [imgFailed, setImgFailed] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [isDesktopFinePointer, setIsDesktopFinePointer] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(DESKTOP_LIQUID_MEDIA_QUERY).matches;
  });

  const canUseLiquid = !prefersReducedMotion && isDesktopFinePointer && !imgFailed;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_LIQUID_MEDIA_QUERY);
    const onChange = () => setIsDesktopFinePointer(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const stageClip = stageClipRef.current;
    const panLayer = panLayerRef.current;
    const lightSweep = lightSweepRef.current;

    if (!section || !heading || !stageClip || !panLayer || !lightSweep) {
      return;
    }

    const syncRevealPan = () => {
      if (revealPanRef.current) {
        revealPanRef.current.style.transform = panLayer.style.transform;
      }
    };

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(stageClip, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 });
        gsap.set(panLayer, { x: 0 });
        syncRevealPan();
        gsap.set(heading, { y: 0, opacity: 1 });
        gsap.set(lightSweep, { opacity: 0, xPercent: 0 });
        return;
      }

      const mm = gsap.matchMedia();

      const setupTimeline = (panStart: number, panEnd: number, isDesktop: boolean) => {
        gsap.set(stageClip, {
          clipPath: isDesktop ? 'inset(7% 0% 7% 0%)' : 'inset(5% 0% 5% 0%)',
          opacity: 0.72,
        });
        gsap.set(panLayer, { x: panStart });
        syncRevealPan();
        gsap.set(heading, { y: isDesktop ? 10 : 8, opacity: 0.88 });
        gsap.set(lightSweep, { xPercent: -32, opacity: 0.16 });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 90%',
            end: 'bottom 84%',
            scrub: isDesktop ? 0.55 : 0.4,
            invalidateOnRefresh: true,
          },
        });

        tl.to(
          stageClip,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            ease: 'none',
            duration: 0.48,
          },
          0
        )
          .to(
            panLayer,
            {
              x: panEnd,
              ease: 'none',
              duration: 0.9,
              onUpdate: syncRevealPan,
            },
            0.05
          )
          .to(
            heading,
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              duration: 0.45,
            },
            0.04
          )
          .to(
            lightSweep,
            {
              xPercent: 40,
              opacity: 0.85,
              ease: 'none',
              duration: 0.48,
            },
            0.15
          )
          .to(
            lightSweep,
            {
              opacity: 0.28,
              ease: 'none',
              duration: 0.37,
            },
            0.63
          );
      };

      mm.add('(min-width: 768px)', () => {
        setupTimeline(14, -14, true);
      });

      mm.add('(max-width: 767px)', () => {
        setupTimeline(8, -8, false);
      });

      return () => {
        mm.revert();
      };
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Desktop-only Liquid Cursor Reveal lifecycle with on-demand gsap.ticker
  useEffect(() => {
    const stageClip = stageClipRef.current;
    const panLayer = panLayerRef.current;
    const revealLayer = revealLayerRef.current;
    const revealPan = revealPanRef.current;

    if (!canUseLiquid || !stageClip || !revealLayer) {
      return;
    }

    // Ensure reveal pan matches current scroll-linked panLayer position immediately
    if (panLayer && revealPan) {
      revealPan.style.transform = panLayer.style.transform;
    }

    let isInside = false;
    let tickerActive = false;
    let alpha = 0;
    let targetAlpha = 0;

    let targetX = stageClip.clientWidth * 0.5;
    let targetY = stageClip.clientHeight * 0.5;

    let x1 = targetX;
    let y1 = targetY;
    let x2 = targetX;
    let y2 = targetY;
    let x3 = targetX;
    let y3 = targetY;
    let vx = 0;
    let vy = 0;

    const resetMaskToHidden = () => {
      alpha = 0;
      targetAlpha = 0;
      isInside = false;
      revealLayer.style.opacity = '0';
      revealLayer.style.visibility = 'hidden';
      revealLayer.style.willChange = 'auto';
    };

    const stopTicker = () => {
      if (!tickerActive) return;
      gsap.ticker.remove(onTick);
      tickerActive = false;
      revealLayer.style.willChange = 'auto';
    };

    const onTick = (_time: number, deltaTime: number) => {
      const dtRatio = Math.min(3, Math.max(0.25, (deltaTime || 16.67) / 16.67));

      const k1 = 1 - Math.pow(1 - 0.18, dtRatio);
      const k2 = 1 - Math.pow(1 - 0.105, dtRatio);
      const k3 = 1 - Math.pow(1 - 0.06, dtRatio);
      const kAlpha = 1 - Math.pow(1 - (targetAlpha > alpha ? 0.16 : 0.09), dtRatio);
      const kVel = 1 - Math.pow(1 - 0.22, dtRatio);

      const prevX1 = x1;
      const prevY1 = y1;

      x1 += (targetX - x1) * k1;
      y1 += (targetY - y1) * k1;
      x2 += (x1 - x2) * k2;
      y2 += (y1 - y2) * k2;
      x3 += (x2 - x3) * k3;
      y3 += (y2 - y3) * k3;
      alpha += (targetAlpha - alpha) * kAlpha;

      const instVx = (x1 - prevX1) / dtRatio;
      const instVy = (y1 - prevY1) / dtRatio;
      vx += (instVx - vx) * kVel;
      vy += (instVy - vy) * kVel;

      // Subtle directional velocity stretching for organic liquid feel
      const absVx = Math.min(28, Math.abs(vx));
      const absVy = Math.min(28, Math.abs(vy));
      const stretchX = Math.min(0.26, absVx * 0.011);
      const stretchY = Math.min(0.26, absVy * 0.011);

      const baseScale = 0.72 + 0.28 * alpha;
      const rxFactor = baseScale * (1 + stretchX - stretchY * 0.28);
      const ryFactor = baseScale * (1 + stretchY - stretchX * 0.28);

      revealLayer.style.opacity = alpha.toFixed(4);
      revealLayer.style.setProperty('--lx1', x1.toFixed(2));
      revealLayer.style.setProperty('--ly1', y1.toFixed(2));
      revealLayer.style.setProperty('--lr1x', (168 * rxFactor).toFixed(2));
      revealLayer.style.setProperty('--lr1y', (168 * ryFactor).toFixed(2));

      revealLayer.style.setProperty('--lx2', x2.toFixed(2));
      revealLayer.style.setProperty('--ly2', y2.toFixed(2));
      revealLayer.style.setProperty('--lr2x', (128 * rxFactor).toFixed(2));
      revealLayer.style.setProperty('--lr2y', (128 * ryFactor).toFixed(2));

      revealLayer.style.setProperty('--lx3', x3.toFixed(2));
      revealLayer.style.setProperty('--ly3', y3.toFixed(2));
      revealLayer.style.setProperty('--lr3x', (92 * rxFactor).toFixed(2));
      revealLayer.style.setProperty('--lr3y', (92 * ryFactor).toFixed(2));

      const settled =
        !isInside &&
        alpha < 0.004 &&
        Math.abs(targetX - x1) < 0.3 &&
        Math.abs(targetY - y1) < 0.3 &&
        Math.abs(x1 - x3) < 0.3 &&
        Math.abs(y1 - y3) < 0.3;

      if (settled) {
        resetMaskToHidden();
        stopTicker();
      }
    };

    const startTicker = () => {
      if (tickerActive) return;
      tickerActive = true;
      revealLayer.style.willChange = 'opacity, mask-image';
      gsap.ticker.add(onTick);
    };

    const updateTargetFromPointer = (e: PointerEvent) => {
      const rect = stageClip.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;

      // Compensate for FlythroughChapter wrapper scale so coordinates match unscaled stage pixels
      const scaleX = stageClip.clientWidth > 0 ? stageClip.clientWidth / rect.width : 1;
      const scaleY = stageClip.clientHeight > 0 ? stageClip.clientHeight / rect.height : 1;

      const rawX = (e.clientX - rect.left) * scaleX;
      const rawY = (e.clientY - rect.top) * scaleY;

      targetX = Math.max(0, Math.min(stageClip.clientWidth, rawX));
      targetY = Math.max(0, Math.min(stageClip.clientHeight, rawY));
      return true;
    };

    const handlePointerEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (!updateTargetFromPointer(e)) return;

      if (alpha < 0.01) {
        x1 = targetX;
        y1 = targetY;
        x2 = targetX;
        y2 = targetY;
        x3 = targetX;
        y3 = targetY;
        vx = 0;
        vy = 0;
      }

      isInside = true;
      targetAlpha = 1;
      revealLayer.style.visibility = 'visible';
      startTicker();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') {
        if (isInside) {
          isInside = false;
          targetAlpha = 0;
        }
        return;
      }

      if (!updateTargetFromPointer(e)) return;

      if (!isInside) {
        if (alpha < 0.01) {
          x1 = targetX;
          y1 = targetY;
          x2 = targetX;
          y2 = targetY;
          x3 = targetX;
          y3 = targetY;
          vx = 0;
          vy = 0;
        }
        isInside = true;
        revealLayer.style.visibility = 'visible';
      }

      targetAlpha = 1;
      startTicker();
    };

    const handlePointerLeave = () => {
      isInside = false;
      targetAlpha = 0;
      if (alpha > 0.004) {
        startTicker();
      } else {
        resetMaskToHidden();
        stopTicker();
      }
    };

    resetMaskToHidden();

    stageClip.addEventListener('pointerenter', handlePointerEnter, { passive: true });
    stageClip.addEventListener('pointermove', handlePointerMove, { passive: true });
    stageClip.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    stageClip.addEventListener('pointercancel', handlePointerLeave, { passive: true });

    return () => {
      stageClip.removeEventListener('pointerenter', handlePointerEnter);
      stageClip.removeEventListener('pointermove', handlePointerMove);
      stageClip.removeEventListener('pointerleave', handlePointerLeave);
      stageClip.removeEventListener('pointercancel', handlePointerLeave);
      stopTicker();
      resetMaskToHidden();
    };
  }, [canUseLiquid]);

  const isTrackFocus = mode === 'track-focus';
  const modeNote = MODE_NOTES[mode];
  const transitionClass = prefersReducedMotion
    ? 'transition-none'
    : 'transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]';

  return (
    <section
      id="performance"
      ref={sectionRef}
      aria-labelledby="performance-heading"
      className="apex-section"
    >
      {/* Subtle top hairline separator */}
      <div aria-hidden="true" className="apex-hairline" />

      <div className="apex-shell flex flex-col md:grid md:grid-cols-[1fr_auto] md:items-end gap-x-8">
        {/* Editorial Header */}
        <div
          ref={headingRef}
          className="order-1 max-w-2xl will-change-transform"
        >
          <p className="apex-eyebrow">
            03 · PERFORMANCE
          </p>

          <h2
            id="performance-heading"
            className="mt-3 apex-heading text-[1.875rem] sm:text-[2.125rem] md:text-[2.25rem] lg:text-[2.95rem] xl:text-[3.5rem]"
          >
            Intent Shaped in Motion
          </h2>

          <p className="mt-4 max-w-[54ch] text-sm sm:text-[15px] lg:text-base leading-[1.6] text-[#D1D5DB]">
            Two visual framing studies show how light alters the coupe’s
            low-slung silhouette—contrasting the wide, composed balance of Grand
            Touring with the tighter stance and subtle crimson accent of Track
            Focus.
          </p>
        </div>

        {/* Minimal Two-State Calibration Selector (Directly above visual stage on mobile, header-right on desktop) */}
        <div className="order-2 mt-5 md:mt-0 md:justify-self-end md:self-end shrink-0">
          <div
            role="group"
            aria-label="Visual performance character mode"
            className="inline-flex items-center gap-7"
          >
            <button
              type="button"
              aria-pressed={mode === 'grand-touring'}
              onClick={() => setMode('grand-touring')}
              className={`relative min-h-[44px] py-2 text-xs font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              } ${
                mode === 'grand-touring'
                  ? 'text-[#F4F5F7]'
                  : 'text-[#9CA3AF] hover:text-[#F4F5F7]'
              }`}
            >
              <span>Grand Touring</span>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-1 h-[1.5px] bg-[#D91E2A] origin-left ${
                  prefersReducedMotion ? 'transition-none' : 'transition-transform duration-200'
                } ${mode === 'grand-touring' ? 'scale-x-100' : 'scale-x-0'}`}
              />
            </button>

            <button
              type="button"
              aria-pressed={mode === 'track-focus'}
              onClick={() => setMode('track-focus')}
              className={`relative min-h-[44px] py-2 text-xs font-medium tracking-[0.12em] uppercase whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              } ${
                mode === 'track-focus'
                  ? 'text-[#F4F5F7]'
                  : 'text-[#9CA3AF] hover:text-[#F4F5F7]'
              }`}
            >
              <span>Track Focus</span>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-1 h-[1.5px] bg-[#D91E2A] origin-left ${
                  prefersReducedMotion ? 'transition-none' : 'transition-transform duration-200'
                } ${mode === 'track-focus' ? 'scale-x-100' : 'scale-x-0'}`}
              />
            </button>
          </div>
        </div>

        {/* Panoramic Visual Stage: 16:10 Mobile / ~21:9 Desktop */}
        <div className="order-3 mt-4 md:col-span-2 md:mt-10 -mx-5 w-[calc(100%+2.5rem)] md:mx-0 md:w-full">
          <div
            ref={stageClipRef}
            className="relative w-full aspect-[16/10] md:aspect-[21/9] overflow-hidden bg-transparent will-change-[clip-path,opacity]"
          >
            {/* Stationary studio feathering masks around panLayerRef and stage atmospheric overlays (keeps stageClipRef bounds 100% pure for Liquid Cursor) */}
            <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.72)_3%,black_8%,black_92%,rgba(0,0,0,0.72)_97%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.72)_3%,black_8%,black_92%,rgba(0,0,0,0.72)_97%,transparent_100%)]">
              <div className="relative w-full h-full [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.72)_4%,black_10%,black_88%,rgba(0,0,0,0.6)_95%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.72)_4%,black_10%,black_88%,rgba(0,0,0,0.6)_95%,transparent_100%)]">
                {/* Scroll-linked horizontal pan wrapper (isolated from mode scale) */}
                <div
                  ref={panLayerRef}
                  className="absolute inset-0 will-change-transform"
                >
                  {/* Mode-linked visual scale & framing wrapper */}
                  <div
                    style={{ transformOrigin: '56% 52%' }}
                    className={`w-full h-full will-change-transform ${transitionClass} ${
                      isTrackFocus
                        ? 'scale-[1.102] md:scale-[1.123]'
                        : 'scale-[1.06] md:scale-[1.08]'
                    }`}
                  >
                    {!imgFailed ? (
                      <img
                        src={MASTER_PLATE_URL}
                        alt="Panoramic studio profile of the APEX R-01 metallic graphite sports coupe showing its full low-slung silhouette, forged wheels, and narrow red rear light blade"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={() => setImgFailed(true)}
                        style={{ objectPosition: '50% 54%' }}
                        className="w-full h-full object-cover select-none block"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label="APEX R-01 panoramic obsidian studio fallback"
                        className="w-full h-full bg-[radial-gradient(ellipse_at_50%_50%,rgba(64,70,84,0.34),#0B0C0F_68%,transparent)]"
                      />
                    )}
                  </div>
                </div>

                {/* Subtle soft studio-light sweep linked to scroll */}
                <div
                  ref={lightSweepRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[65%] bg-[radial-gradient(ellipse_at_50%_75%,rgba(226,232,240,0.09),rgba(226,232,240,0.02)_45%,transparent_75%)] will-change-transform"
                />

                {/* Atmospheric darkening & edge blend (deepens slightly in Track Focus) */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050507]/60 via-transparent to-[#050507]/45 ${transitionClass} ${
                    isTrackFocus ? 'opacity-100' : 'opacity-75'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/50 via-transparent to-[#050507]/50 ${transitionClass} ${
                    isTrackFocus ? 'opacity-100' : 'opacity-70'
                  }`}
                />

                {/* Track Focus restrained crimson accent near existing rear red light signature */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_84%_46%,rgba(217,30,42,0.18),rgba(217,30,42,0.05)_24%,transparent_48%)] ${transitionClass} ${
                    isTrackFocus ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              </div>
            </div>

            {/* Desktop Fine-Pointer Liquid Cursor Reveal Layer (stacked above dark scrims, hidden & inert unless active) */}
            {canUseLiquid && (
              <div
                ref={revealLayerRef}
                aria-hidden="true"
                style={LIQUID_LAYER_STYLE}
                className="pointer-events-none select-none absolute inset-0 overflow-hidden"
              >
                {/* Mirrored pan & mode scale wrapper for exact vehicle registration */}
                <div ref={revealPanRef} className="absolute inset-0">
                  <div
                    style={{ transformOrigin: '56% 52%' }}
                    className={`w-full h-full ${transitionClass} ${
                      isTrackFocus
                        ? 'scale-[1.102] md:scale-[1.123]'
                        : 'scale-[1.06] md:scale-[1.08]'
                    }`}
                  >
                    <img
                      src={MASTER_PLATE_URL}
                      alt=""
                      referrerPolicy="no-referrer"
                      decoding="async"
                      style={{ objectPosition: '50% 54%' }}
                      className="w-full h-full object-cover select-none block brightness-[1.52] contrast-[0.95] saturate-[1.12]"
                    />
                  </div>
                </div>

                {/* Cursor-following directional studio reflection clipped inside the liquid aperture */}
                <div
                  style={LIQUID_OPTICAL_SHEEN_STYLE}
                  className="pointer-events-none absolute inset-0 mix-blend-screen"
                />

                {/* Restrained aerodynamic wind-tunnel datum lines visible only within the liquid aperture */}
                <svg
                  viewBox="0 0 1400 600"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  <path
                    d="M 40 198 C 340 190, 720 182, 1360 194"
                    stroke="#F4F5F7"
                    strokeOpacity="0.34"
                    strokeWidth="1.05"
                    strokeDasharray="7 7"
                  />
                  <path
                    d="M 80 284 C 420 276, 860 272, 1340 284"
                    stroke="#F4F5F7"
                    strokeOpacity="0.42"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M 860 258 C 1020 250, 1180 252, 1340 264"
                    stroke="#D91E2A"
                    strokeOpacity="0.62"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M 60 398 C 440 396, 920 398, 1340 396"
                    stroke="#9CA3AF"
                    strokeOpacity="0.32"
                    strokeWidth="1"
                    strokeDasharray="5 8"
                  />
                  <line
                    x1="60"
                    y1="462"
                    x2="1340"
                    y2="462"
                    stroke="#F4F5F7"
                    strokeOpacity="0.22"
                    strokeWidth="0.9"
                  />
                  <line
                    x1="385"
                    y1="140"
                    x2="385"
                    y2="480"
                    stroke="#F4F5F7"
                    strokeOpacity="0.18"
                    strokeWidth="0.85"
                    strokeDasharray="3 6"
                  />
                  <line
                    x1="1015"
                    y1="140"
                    x2="1015"
                    y2="480"
                    stroke="#F4F5F7"
                    strokeOpacity="0.18"
                    strokeWidth="0.85"
                    strokeDasharray="3 6"
                  />
                </svg>

                {/* Subtle outer perimeter blend so frame edges stay integrated into #050507 */}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_64%,rgba(5,5,7,0.58)_100%)]" />
              </div>
            )}
          </div>
        </div>

        {/* Quiet Minimal Lower Note & Conceptual Disclosure */}
        <div className="order-4 mt-5 md:mt-6 md:col-span-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[11px] tracking-[0.03em] text-[#9CA3AF]">
          <p className="font-mono text-[11px] tracking-[0.06em] text-[#D1D5DB]/85">
            {modeNote}
          </p>
          <p>
            Conceptual study — no verified test data or production claims.
          </p>
        </div>
      </div>
    </section>
  );
}
