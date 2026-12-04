import { useEffect, useRef, useState, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type FlythroughMode = 'chapter' | 'entry' | 'finale';

interface FlythroughChapterProps {
  children: ReactNode;
  mode?: FlythroughMode;
}

export function FlythroughChapter({
  children,
  mode = 'chapter',
}: FlythroughChapterProps) {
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

    const isEntry = mode === 'entry';
    const isFinale = mode === 'finale';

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

      // Desktop (>= 768px): restrained 2.5D depth corridor
      // chapter: approach -> plateau -> exit; entry: flat Hero handoff -> plateau -> exit; finale: approach -> extended plateau
      mm.add('(min-width: 768px)', () => {
        gsap.set(plane, {
          scale: isEntry ? 1 : 0.965,
          rotateX: isEntry ? 0 : 2.2,
          x: 0,
          y: 0,
          opacity: isEntry ? 1 : 0.88,
          transformOrigin: '50% 50%',
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: outer,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
            invalidateOnRefresh: true,
          },
        });

        if (isFinale) {
          // A — Approach (0.00 -> 0.22) -> B — Extended Neutral Reading Plateau (0.22 -> 1.00), no exit tilt
          tl.fromTo(
            plane,
            {
              scale: 0.965,
              rotateX: 2.2,
              opacity: 0.88,
            },
            {
              scale: 1,
              rotateX: 0,
              opacity: 1,
              duration: 0.22,
              ease: 'power2.out',
            },
            0
          ).to({}, { duration: 0.78 }, 0.22);
        } else if (isEntry) {
          // A+B — Flat Hero handoff & Neutral Plateau (0.00 -> 0.80) -> C — Exit toward Engineering (0.80 -> 1.00)
          tl.to({}, { duration: 0.8 }, 0).fromTo(
            plane,
            {
              scale: 1,
              rotateX: 0,
              opacity: 1,
            },
            {
              scale: 0.97,
              rotateX: -1.8,
              opacity: 0.86,
              duration: 0.2,
              ease: 'power2.in',
              immediateRender: false,
            },
            0.8
          );
        } else {
          // A — Approach (0.00 -> 0.20)
          tl.fromTo(
            plane,
            {
              scale: 0.965,
              rotateX: 2.2,
              opacity: 0.88,
            },
            {
              scale: 1,
              rotateX: 0,
              opacity: 1,
              duration: 0.2,
              ease: 'power2.out',
            },
            0
          )
            // B — Neutral Reading Plateau (0.20 -> 0.80): held flat at scale 1, rotateX 0, opacity 1
            // C — Exit (0.80 -> 1.00)
            .fromTo(
              plane,
              {
                scale: 1,
                rotateX: 0,
                opacity: 1,
              },
              {
                scale: 0.97,
                rotateX: -1.8,
                opacity: 0.86,
                duration: 0.2,
                ease: 'power2.in',
                immediateRender: false,
              },
              0.8
            );
        }

        return () => {
          gsap.set(plane, {
            scale: 1,
            rotateX: 0,
            x: 0,
            y: 0,
            opacity: 1,
            transformOrigin: '50% 50%',
          });
        };
      });

      // Mobile (< 768px): subtle scale-only transitions without rotateX, perspective, or opacity fade
      mm.add('(max-width: 767px)', () => {
        gsap.set(plane, {
          scale: isEntry ? 1 : 0.982,
          rotateX: 0,
          x: 0,
          y: 0,
          opacity: 1,
          transformOrigin: '50% 50%',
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

        if (isFinale) {
          // A — Approach (0.00 -> 0.20) -> B — Extended Neutral Plateau (0.20 -> 1.00), no exit drop
          tl.fromTo(
            plane,
            {
              scale: 0.982,
            },
            {
              scale: 1,
              duration: 0.2,
              ease: 'power2.out',
            },
            0
          ).to({}, { duration: 0.8 }, 0.2);
        } else if (isEntry) {
          // A+B — Flat Hero handoff & Neutral Plateau (0.00 -> 0.82) -> C — Exit toward Engineering (0.82 -> 1.00)
          tl.to({}, { duration: 0.82 }, 0).fromTo(
            plane,
            {
              scale: 1,
            },
            {
              scale: 0.985,
              duration: 0.18,
              ease: 'power2.in',
              immediateRender: false,
            },
            0.82
          );
        } else {
          // A — Approach (0.00 -> 0.18)
          tl.fromTo(
            plane,
            {
              scale: 0.982,
            },
            {
              scale: 1,
              duration: 0.18,
              ease: 'power2.out',
            },
            0
          )
            // B — Neutral Reading Plateau (0.18 -> 0.82): held flat at scale 1, opacity 1
            // C — Exit (0.82 -> 1.00)
            .fromTo(
              plane,
              {
                scale: 1,
              },
              {
                scale: 0.985,
                duration: 0.18,
                ease: 'power2.in',
                immediateRender: false,
              },
              0.82
            );
        }

        return () => {
          gsap.set(plane, {
            scale: 1,
            rotateX: 0,
            x: 0,
            y: 0,
            opacity: 1,
            transformOrigin: '50% 50%',
          });
        };
      });

      return () => {
        mm.revert();
      };
    }, outerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion, mode]);

  return (
    <div
      ref={outerRef}
      className="relative w-full md:[perspective:1400px]"
    >
      <div
        ref={planeRef}
        className={`relative w-full ${
          prefersReducedMotion ? '' : 'will-change-transform md:will-change-[transform,opacity]'
        }`}
      >
        {children}
      </div>
    </div>
  );
}
