import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { Menu, X } from 'lucide-react';
import { ApexLogo } from './ApexLogo';

type SectionId = 'hero' | 'design' | 'engineering' | 'performance' | 'reveal';

interface NavLinkItem {
  id: Exclude<SectionId, 'hero'>;
  label: string;
  href: string;
}

const NAV_LINKS: NavLinkItem[] = [
  { id: 'design', label: 'Design', href: '#design' },
  { id: 'engineering', label: 'Engineering', href: '#engineering' },
  { id: 'performance', label: 'Performance', href: '#performance' },
  { id: 'reveal', label: 'Reveal', href: '#reveal' },
];

const SECTION_ORDER: SectionId[] = [
  'hero',
  'design',
  'engineering',
  'performance',
  'reveal',
];

export function TopBar() {
  const [activeSection, setActiveSection] = useState<SectionId>('hero');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navContainerRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let rafId: number | null = null;

    const updateActiveSection = () => {
      rafId = null;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40;

      if (atBottom) {
        setActiveSection((prev) => (prev !== 'reveal' ? 'reveal' : prev));
        return;
      }

      const threshold = Math.max(96, window.innerHeight * 0.35);
      let nextSection: SectionId = 'hero';

      for (let i = SECTION_ORDER.length - 1; i >= 0; i--) {
        const id = SECTION_ORDER[i];
        const el = document.getElementById(id);
        if (!el) continue;

        if (el.getBoundingClientRect().top <= threshold) {
          nextSection = id;
          break;
        }
      }

      setActiveSection((prev) => (prev !== nextSection ? nextSection : prev));
    };

    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(event.target as Node)
      ) {
        setIsMenuOpen(false);
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [isMenuOpen]);

  const navigateToSection = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, targetId: SectionId) => {
      event.preventDefault();
      setIsMenuOpen(false);

      const prefersReducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
      ).matches;
      const behavior: ScrollBehavior = prefersReducedMotion ? 'auto' : 'smooth';

      if (targetId === 'hero') {
        window.scrollTo({ top: 0, behavior });
        return;
      }

      const targetEl = document.getElementById(targetId);
      if (!targetEl) return;

      const headerOffset = window.innerWidth >= 768 ? 64 : 48;
      const targetTop = Math.max(
        0,
        targetEl.getBoundingClientRect().top + window.scrollY - headerOffset
      );

      window.scrollTo({ top: targetTop, behavior });
    },
    []
  );

  return (
    <div ref={navContainerRef} className="fixed top-0 left-0 right-0 z-40">
      <header
        className="w-full bg-[#050507]/90 backdrop-blur-md border-b border-white/[0.06] md:bg-[#050507]/68 md:backdrop-blur-md md:border-b-0"
        aria-label="Campaign navigation"
      >
        <div className="apex-shell h-12 md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Clean single-element Brand Lockup */}
          <a
            href="#hero"
            onClick={(e) => navigateToSection(e, 'hero')}
            aria-label="APEX R-01 — Return to top"
            aria-current={activeSection === 'hero' ? 'location' : undefined}
            className="inline-flex items-center text-[#F4F5F7] hover:text-white transition-colors duration-150 motion-reduce:transition-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A]"
          >
            <ApexLogo variant="full" decorative className="h-[18px] md:h-[20px] w-auto" />
          </a>

          {/* Zone 2: 4 Single-line Navigation Links */}
          <nav
            className="hidden md:flex items-center gap-7 lg:gap-9"
            aria-label="Page sections"
          >
            {NAV_LINKS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => navigateToSection(e, item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`relative py-2 text-xs font-medium tracking-[0.06em] transition-colors duration-150 motion-reduce:transition-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A] ${
                    isActive
                      ? 'text-[#F4F5F7]'
                      : 'text-[#B4BAC5] hover:text-[#F4F5F7]'
                  }`}
                >
                  {item.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0.5 h-[1.5px] bg-[#D91E2A] transition-transform duration-200 motion-reduce:transition-none origin-left ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Primary Desktop Action + Mobile Menu Toggle */}
          <div className="flex items-center shrink-0">
            <a
              href="#reveal"
              onClick={(e) => navigateToSection(e, 'reveal')}
              className="hidden md:inline-flex items-center justify-center px-4 py-2 border border-white/20 bg-white/[0.04] hover:border-[#D91E2A]/80 hover:bg-[#D91E2A]/10 text-xs font-medium tracking-[0.06em] text-[#F4F5F7] transition-colors duration-150 motion-reduce:transition-none whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D91E2A]"
            >
              Final Study
            </a>

            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setIsMenuOpen((prev) => !prev)}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-nav-menu"
              aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 text-[#F4F5F7] hover:text-white transition-colors duration-150 motion-reduce:transition-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91E2A]"
            >
              {isMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile vertical dark drawer */}
      {isMenuOpen && (
        <nav
          id="mobile-nav-menu"
          aria-label="Mobile page sections"
          className="md:hidden w-full bg-[#050507]/95 backdrop-blur-md border-b border-white/10"
        >
          <div className="apex-shell py-3 flex flex-col gap-0.5">
            {NAV_LINKS.map((item, idx) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => navigateToSection(e, item.id)}
                  aria-current={isActive ? 'location' : undefined}
                  className={`min-h-[44px] flex items-center justify-between text-xs font-medium tracking-[0.08em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D91E2A] ${
                    isActive
                      ? 'text-[#F4F5F7]'
                      : 'text-[#B4BAC5] hover:text-[#F4F5F7]'
                  }`}
                >
                  <span className="inline-flex items-center gap-3">
                    <span className="font-mono text-[11px] tabular-nums tracking-[0.12em] text-[#9CA3AF]">
                      0{idx + 1}
                    </span>
                    <span>{item.label}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-[1.5px] w-4 bg-[#D91E2A] transition-opacity duration-150 ${
                      isActive ? 'opacity-100' : 'opacity-0'
                    }`}
                  />
                </a>
              );
            })}
            <div className="mt-2 pt-3 pb-1 border-t border-white/10 flex items-center justify-between text-[#F4F5F7]">
              <div className="inline-flex items-center gap-2.5">
                <ApexLogo variant="mark" decorative className="h-3.5 w-auto" />
                <span className="font-mono text-[11px] tracking-[0.12em] text-[#D1D5DB]">
                  APEX R-01
                </span>
              </div>
              <span className="font-mono text-[11px] tracking-[0.1em] text-[#9CA3AF]">
                Concept Study
              </span>
            </div>
          </div>
        </nav>
      )}
    </div>
  );
}
