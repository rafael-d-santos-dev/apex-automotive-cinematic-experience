import { useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface FlythroughChapterProps {
  children: ReactNode;
}

export function FlythroughChapter({ children }: FlythroughChapterProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);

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
    const outer = outerRef.current;
    const plane = planeRef.current;
    if (!outer || !plane) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(plane, {
          scale: 1,
          rotateX: 0,
          x: 0,
          y: 0,
          opacity: 1,
          transformOrigin: '50% 0%',
        });
        return;
      }

      const mm = gsap.matchMedia();

      // Desktop (>= 768px): restrained 3-stage 2.5D depth corridor (approach -> focal dwell -> exit)
      mm.add('(min-width: 768px)', () => {
        gsap.set(plane, {
          scale: 0.94,
          rotateX: 4,
          x: 0,
          y: 0,
          opacity: 0.72,
          transformOrigin: '50% 0%',
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: outer,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });

        // A — Approach (0.00 -> 0.30)
        tl.fromTo(
          plane,
          {
            scale: 0.94,
            rotateX: 4,
            opacity: 0.72,
          },
          {
            scale: 1,
            rotateX: 0,
            opacity: 1,
            duration: 0.3,
            ease: 'power1.out',
          },
          0
        )
          // B — Focal Dwell (0.30 -> 0.70): held flat at scale 1, rotateX 0, opacity 1
          // C — Exit (0.70 -> 1.00)
          .fromTo(
            plane,
            {
              scale: 1,
              rotateX: 0,
              opacity: 1,
            },
            {
              scale: 0.95,
              rotateX: -3.5,
              opacity: 0.65,
              duration: 0.3,
              ease: 'power1.in',
              immediateRender: false,
            },
            0.7
          );

        return () => {
          gsap.set(plane, {
            scale: 1,
            rotateX: 0,
            x: 0,
            y: 0,
            opacity: 1,
            transformOrigin: '50% 0%',
          });
        };
      });

      // Mobile (< 768px): 2D compositor-only scale and opacity without perspective tilt
      mm.add('(max-width: 767px)', () => {
        gsap.set(plane, {
          scale: 0.965,
          rotateX: 0,
          x: 0,
          y: 0,
          opacity: 0.82,
          transformOrigin: '50% 0%',
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: outer,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        });

        // A — Approach (0.00 -> 0.28)
        tl.fromTo(
          plane,
          {
            scale: 0.965,
            opacity: 0.82,
          },
          {
            scale: 1,
            opacity: 1,
            duration: 0.28,
            ease: 'power1.out',
          },
          0
        )
          // B — Focal Dwell (0.28 -> 0.72): held flat at scale 1, opacity 1
          // C — Exit (0.72 -> 1.00)
          .fromTo(
            plane,
            {
              scale: 1,
              opacity: 1,
            },
            {
              scale: 0.975,
              opacity: 0.82,
              duration: 0.28,
              ease: 'power1.in',
              immediateRender: false,
            },
            0.72
          );

        return () => {
          gsap.set(plane, {
            scale: 1,
            rotateX: 0,
            x: 0,
            y: 0,
            opacity: 1,
            transformOrigin: '50% 0%',
          });
        };
      });

      return () => {
        mm.revert();
      };
    }, outerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div
      ref={outerRef}
      className="relative w-full md:[perspective:1400px]"
    >
      <div
        ref={planeRef}
        className={`relative w-full ${
          prefersReducedMotion ? '' : 'will-change-[transform,opacity]'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
