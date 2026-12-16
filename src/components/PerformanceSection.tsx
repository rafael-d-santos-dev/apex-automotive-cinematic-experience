import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WIND_TUNNEL_URL } from '../data/sequenceConfig';

gsap.registerPlugin(ScrollTrigger);

type PerformanceMode = 'grand-touring' | 'track-focus';
type StudioLightingMode = 'zenith-key' | 'crimson-track';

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
    'radial-gradient(ellipse 128px 70px at calc(var(--lx2, -999) * 1px) calc(var(--ly2, -999) * 1px), rgba(217, 30, 42, 0.16) 0%, rgba(217, 30, 42, 0.04) 48%, transparent 80%)',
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
  const [lighting, setLighting] = useState<StudioLightingMode>('zenith-key');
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

    if (!section || !heading || !stageClip || !panLayer || !lightSweep) return;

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
          clipPath: isDesktop ? 'inset(6% 0% 6% 0%)' : 'inset(4% 0% 4% 0%)',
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
          { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, ease: 'none', duration: 0.48 },
          0
        )
          .to(
            panLayer,
            { x: panEnd, ease: 'none', duration: 0.9, onUpdate: syncRevealPan },
            0.05
          )
          .to(heading, { y: 0, opacity: 1, ease: 'none', duration: 0.45 }, 0.04)
          .to(lightSweep, { xPercent: 40, opacity: 0.85, ease: 'none', duration: 0.48 }, 0.15)
          .to(lightSweep, { opacity: 0.28, ease: 'none', duration: 0.37 }, 0.63);
      };

      mm.add('(min-width: 768px)', () => setupTimeline(14, -14, true));
      mm.add('(max-width: 767px)', () => setupTimeline(8, -8, false));

      return () => mm.revert();
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Desktop-only Liquid Cursor Reveal lifecycle
  useEffect(() => {
    const stageClip = stageClipRef.current;
    const panLayer = panLayerRef.current;
    const revealLayer = revealLayerRef.current;
    const revealPan = revealPanRef.current;

    if (!canUseLiquid || !stageClip || !revealLayer) return;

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
  const isCrimsonLight = lighting === 'crimson-track';
  const transitionClass = prefersReducedMotion
    ? 'transition-none'
    : 'transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]';

  const statusSummary = `Framing: ${
    isTrackFocus ? 'Track Focus' : 'Grand Touring'
  } · Studio Light: ${isCrimsonLight ? 'Crimson Track' : 'Zenith Key'}`;

  return (
    <section
      id="performance"
      ref={sectionRef}
      aria-labelledby="performance-heading"
      className="apex-section"
    >
      <div aria-hidden="true" className="apex-hairline" />

      <div className="apex-shell flex flex-col lg:grid lg:grid-cols-[1fr_auto] lg:items-end gap-x-8">
        {/* Editorial Header */}
        <div ref={headingRef} className="order-1 max-w-2xl will-change-transform">
          <p className="apex-eyebrow">03. Aerodynamic Study</p>

          <h2
            id="performance-heading"
            className="mt-3 apex-heading text-[1.875rem] sm:text-[2.125rem] md:text-[2.5rem] lg:text-[3rem] xl:text-[3.5rem]"
          >
            Intent Shaped in Motion
          </h2>

          <p className="mt-4 max-w-[54ch] text-sm sm:text-[15px] lg:text-base leading-[1.6] text-[#D1D5DB]">
            Inside the wind-tunnel pavilion, adjust framing and overhead studio
            illumination to examine how airflow vectors wrap the front splitter,
            greenhouse, and rear haunch.
          </p>
        </div>

        {/* Dual Interactive Controls: Framing + Studio Lighting */}
        <div className="order-2 mt-6 lg:mt-0 lg:justify-self-end lg:self-end flex flex-wrap items-center gap-6 shrink-0">
          {/* Framing Selector */}
          <div role="group" aria-label="Framing mode" className="inline-flex items-center gap-5">
            <button
              type="button"
              aria-pressed={!isTrackFocus}
              onClick={() => setMode('grand-touring')}
              className={`relative min-h-[44px] py-2 text-xs font-medium tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              } ${!isTrackFocus ? 'text-[#F4F5F7]' : 'text-[#B4BAC5] hover:text-[#F4F5F7]'}`}
            >
              <span>Grand Touring</span>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-1 h-[1.5px] bg-[#D91E2A] origin-left ${
                  prefersReducedMotion ? 'transition-none' : 'transition-transform duration-200'
                } ${!isTrackFocus ? 'scale-x-100' : 'scale-x-0'}`}
              />
            </button>

            <button
              type="button"
              aria-pressed={isTrackFocus}
              onClick={() => setMode('track-focus')}
              className={`relative min-h-[44px] py-2 text-xs font-medium tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              } ${isTrackFocus ? 'text-[#F4F5F7]' : 'text-[#B4BAC5] hover:text-[#F4F5F7]'}`}
            >
              <span>Track Focus</span>
              <span
                aria-hidden="true"
                className={`absolute left-0 right-0 bottom-1 h-[1.5px] bg-[#D91E2A] origin-left ${
                  prefersReducedMotion ? 'transition-none' : 'transition-transform duration-200'
                } ${isTrackFocus ? 'scale-x-100' : 'scale-x-0'}`}
              />
            </button>
          </div>

          <span aria-hidden="true" className="hidden sm:inline-block h-4 w-px bg-white/15" />

          {/* Studio Lighting Selector */}
          <div
            role="group"
            aria-label="Studio lighting temperature"
            className="inline-flex items-center p-1 border border-white/15 bg-[#0B0C0F]/80"
          >
            <button
              type="button"
              aria-pressed={!isCrimsonLight}
              onClick={() => setLighting('zenith-key')}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium tracking-[0.04em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              } ${
                !isCrimsonLight
                  ? 'bg-white/12 text-[#F4F5F7]'
                  : 'text-[#B4BAC5] hover:text-[#F4F5F7]'
              }`}
            >
              Zenith Key
            </button>
            <button
              type="button"
              aria-pressed={isCrimsonLight}
              onClick={() => setLighting('crimson-track')}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium tracking-[0.04em] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91E2A] ${
                prefersReducedMotion ? 'transition-none' : 'transition-colors duration-150'
              } ${
                isCrimsonLight
                  ? 'bg-[#D91E2A]/25 text-[#F4F5F7]'
                  : 'text-[#B4BAC5] hover:text-[#F4F5F7]'
              }`}
            >
              Crimson Track
            </button>
          </div>
        </div>

        {/* Panoramic Wind-Tunnel Stage */}
        <div className="order-3 mt-5 lg:col-span-2 md:mt-10 -mx-5 w-[calc(100%+2.5rem)] md:mx-0 md:w-full">
          <div
            ref={stageClipRef}
            className="relative w-full aspect-[16/10] md:aspect-[21/9] overflow-hidden bg-transparent will-change-[clip-path,opacity]"
          >
            <div className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.72)_3%,black_8%,black_92%,rgba(0,0,0,0.72)_97%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_right,transparent_0%,rgba(0,0,0,0.72)_3%,black_8%,black_92%,rgba(0,0,0,0.72)_97%,transparent_100%)]">
              <div className="relative w-full h-full [mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.45)_11%,black_22%,black_88%,rgba(0,0,0,0.6)_96%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.45)_11%,black_22%,black_88%,rgba(0,0,0,0.6)_96%,transparent_100%)]">
                <div ref={panLayerRef} className="absolute inset-0 will-change-transform">
                  <div
                    style={{ transformOrigin: '48% 58%' }}
                    className={`w-full h-full will-change-transform ${transitionClass} ${
                      isTrackFocus
                        ? 'scale-[1.12] md:scale-[1.15]'
                        : 'scale-[1.03] md:scale-[1.05]'
                    }`}
                  >
                    {!imgFailed ? (
                      <img
                        src={WIND_TUNNEL_URL}
                        alt="Wide cinematic front three-quarter photograph of the APEX R-01 inside a dark architectural wind-tunnel pavilion with turbine fans and linear floor lighting"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        decoding="async"
                        onError={() => setImgFailed(true)}
                        style={{ objectPosition: '50% 58%' }}
                        className="w-full h-full object-cover select-none block"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label="APEX R-01 wind-tunnel studio fallback"
                        className="w-full h-full bg-[radial-gradient(ellipse_at_50%_50%,rgba(64,70,84,0.34),#0B0C0F_68%,transparent)]"
                      />
                    )}
                  </div>
                </div>

                {/* Scroll-linked overhead softbox glint sweep */}
                <div
                  ref={lightSweepRef}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 w-[65%] bg-[radial-gradient(ellipse_at_50%_75%,rgba(226,232,240,0.11),rgba(226,232,240,0.02)_45%,transparent_75%)] will-change-transform"
                />

                {/* Top ceiling softbox blend & perimeter vignette */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-[#050507]/85 via-transparent via-[24%] to-[#050507]/60 ${transitionClass}`}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050507]/50 via-transparent to-[#050507]/50 ${transitionClass} ${
                    isTrackFocus ? 'opacity-100' : 'opacity-70'
                  }`}
                />

                {/* Lighting temperature response: Zenith Key cool sheen vs Crimson Track rear/floor glow */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_42%_at_50%_18%,rgba(226,232,240,0.14),transparent_70%)] ${transitionClass} ${
                    isCrimsonLight ? 'opacity-10' : 'opacity-85'
                  }`}
                />
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_48%_56%_at_68%_56%,rgba(217,30,42,0.22),rgba(217,30,42,0.06)_44%,transparent_76%)] ${transitionClass} ${
                    isCrimsonLight ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {/* Subtle aerodynamic streamline vectors synchronized with lighting state */}
                <svg
                  viewBox="0 0 1400 600"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 w-full h-full ${transitionClass} ${
                    isCrimsonLight ? 'opacity-75' : 'opacity-30'
                  }`}
                >
                  <path
                    d="M 120 350 C 380 280, 680 232, 1280 250"
                    stroke={isCrimsonLight ? '#D91E2A' : '#F4F5F7'}
                    strokeOpacity="0.48"
                    strokeWidth="1.2"
                    strokeDasharray="8 8"
                  />
                  <path
                    d="M 160 445 C 440 420, 820 398, 1260 402"
                    stroke="#F4F5F7"
                    strokeOpacity="0.32"
                    strokeWidth="1"
                  />
                </svg>
              </div>
            </div>

            {/* Desktop Fine-Pointer Liquid Cursor Reveal Layer */}
            {canUseLiquid && (
              <div
                ref={revealLayerRef}
                aria-hidden="true"
                style={LIQUID_LAYER_STYLE}
                className="pointer-events-none select-none absolute inset-0 overflow-hidden"
              >
                <div ref={revealPanRef} className="absolute inset-0">
                  <div
                    style={{ transformOrigin: '48% 58%' }}
                    className={`w-full h-full ${transitionClass} ${
                      isTrackFocus
                        ? 'scale-[1.12] md:scale-[1.15]'
                        : 'scale-[1.03] md:scale-[1.05]'
                    }`}
                  >
                    <img
                      src={WIND_TUNNEL_URL}
                      alt=""
                      referrerPolicy="no-referrer"
                      decoding="async"
                      style={{ objectPosition: '50% 58%' }}
                      className="w-full h-full object-cover select-none block brightness-[1.45] contrast-[0.98] saturate-[1.14]"
                    />
                  </div>
                </div>

                <div
                  style={LIQUID_OPTICAL_SHEEN_STYLE}
                  className="pointer-events-none absolute inset-0 mix-blend-screen"
                />

                <svg
                  viewBox="0 0 1400 600"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                >
                  <path d="M 80 290 C 390 245, 760 220, 1320 242" stroke="#F4F5F7" strokeOpacity="0.42" strokeWidth="1.15" strokeDasharray="7 7" />
                  <path d="M 120 365 C 440 330, 860 310, 1310 326" stroke="#D91E2A" strokeOpacity="0.72" strokeWidth="1.35" />
                  <path d="M 140 468 C 460 452, 880 448, 1300 452" stroke="#9CA3AF" strokeOpacity="0.38" strokeWidth="1" />
                </svg>

                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_64%,rgba(5,5,7,0.58)_100%)]" />
              </div>
            )}
          </div>
        </div>

        {/* Clean Accessible State Readout & Conceptual Disclosure */}
        <div className="order-4 mt-5 md:mt-6 lg:col-span-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#B4BAC5]">
          <p aria-live="polite" className="font-mono text-[11px] tracking-[0.06em] text-[#D1D5DB]">
            {statusSummary}
          </p>
          <p className="text-[11px] text-[#9CA3AF]">
            Conceptual wind-tunnel study — non-production specifications.
          </p>
        </div>
      </div>
    </section>
  );
}
