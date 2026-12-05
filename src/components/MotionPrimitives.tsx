import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '../hooks/usePreferences';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

/**
 * Coordinates Preloader's final 200ms overlap with hero reveals on initial load.
 * Defaults to `true` so SSR, subsequent route visits, and back navigation reveal immediately.
 */
const HeroRevealContext = createContext<boolean>(true);

export function HeroRevealProvider({
  ready,
  children,
}: {
  ready: boolean;
  children: React.ReactNode;
}) {
  return <HeroRevealContext.Provider value={ready}>{children}</HeroRevealContext.Provider>;
}

/**
 * Shared IntersectionObserver registry so reveal primitives never trigger
 * synchronous getBoundingClientRect() layout thrashing on mount.
 */
type ObserverCallback = (entry: IntersectionObserverEntry) => void;
const observerCallbacks = new WeakMap<Element, ObserverCallback>();
let sharedRevealObserver: IntersectionObserver | null = null;

function observeReveal(el: Element, cb: ObserverCallback): () => void {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
    return () => {};
  }
  if (!sharedRevealObserver) {
    sharedRevealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const handler = observerCallbacks.get(entry.target);
          if (handler) {
            handler(entry);
          }
        }
      },
      { threshold: 0.04, rootMargin: '0px 0px -32px 0px' }
    );
  }
  observerCallbacks.set(el, cb);
  sharedRevealObserver.observe(el);
  return () => {
    observerCallbacks.delete(el);
    sharedRevealObserver?.unobserve(el);
  };
}

function useFineDesktopPointer(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(pointer: fine) and (hover: hover)').matches &&
      window.innerWidth >= 1024
    );
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(pointer: fine) and (hover: hover)');
    const update = () => setIsDesktop(mq.matches && window.innerWidth >= 1024);
    mq.addEventListener('change', update);
    window.addEventListener('resize', update, { passive: true });
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return isDesktop;
}

export function TextReveal({
  children,
  delay = 0,
  hero = false,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  hero?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const heroReady = useContext(HeroRevealContext);
  const innerRef = useRef<HTMLSpanElement | null>(null);
  const revealedRef = useRef(false);

  useEffect(() => {
    const el = innerRef.current;
    if (!el) return;

    if (reduced) {
      gsap.set(el, { yPercent: 0, opacity: 1, clearProps: 'transform,opacity,willChange' });
      revealedRef.current = true;
      return;
    }

    if (hero) {
      if (!heroReady) {
        gsap.set(el, { yPercent: 28, opacity: 1 });
        return;
      }
      if (revealedRef.current) {
        gsap.set(el, { yPercent: 0, opacity: 1 });
        return;
      }
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { yPercent: 28, opacity: 1 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.52,
            delay,
            ease: 'power3.out',
            clearProps: 'willChange',
            onComplete: () => {
              revealedRef.current = true;
            },
          }
        );
      }, el);
      const failsafe = window.setTimeout(() => {
        gsap.to(el, { yPercent: 0, opacity: 1, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
        revealedRef.current = true;
      }, 750);
      return () => {
        window.clearTimeout(failsafe);
        ctx.revert();
      };
    }

    let animated = false;
    let hiddenBelowFold = false;
    const unobserve = observeReveal(el, (entry) => {
      if (animated) return;
      if (entry.isIntersecting) {
        animated = true;
        unobserve();
        gsap.fromTo(
          el,
          { yPercent: hiddenBelowFold ? 100 : 35, opacity: hiddenBelowFold ? 0 : 0.01 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.62,
            delay,
            ease: 'power3.out',
            clearProps: 'willChange',
          }
        );
      } else if (!hiddenBelowFold) {
        hiddenBelowFold = true;
        gsap.set(el, { yPercent: 100, opacity: 0 });
      }
    });

    const failsafe = window.setTimeout(() => {
      if (!animated) {
        const top = el.getBoundingClientRect().top;
        if (top < window.innerHeight * 1.05) {
          animated = true;
          unobserve();
          gsap.to(el, { yPercent: 0, opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        }
      }
    }, 800);

    return () => {
      window.clearTimeout(failsafe);
      unobserve();
      gsap.killTweensOf(el);
    };
  }, [delay, hero, heroReady, reduced]);

  if (reduced) {
    return <span className={`block ${className}`}>{children}</span>;
  }

  return (
    <span className={`block overflow-hidden pb-[0.18em] -mb-[0.18em] ${className}`}>
      <span ref={innerRef} className="block will-change-transform">
        {children}
      </span>
    </span>
  );
}

export function FadeUp({
  children,
  delay = 0,
  hero = false,
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  hero?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const heroReady = useContext(HeroRevealContext);
  const ref = useRef<HTMLDivElement | null>(null);
  const revealedRef = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      gsap.set(el, { y: 0, opacity: 1, clearProps: 'transform,opacity,willChange' });
      revealedRef.current = true;
      return;
    }

    if (hero) {
      if (!heroReady) {
        gsap.set(el, { y: 14, opacity: 1 });
        return;
      }
      if (revealedRef.current) {
        gsap.set(el, { y: 0, opacity: 1 });
        return;
      }
      const ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { y: 14, opacity: 1 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            delay,
            ease: 'power3.out',
            clearProps: 'willChange',
            onComplete: () => {
              revealedRef.current = true;
            },
          }
        );
      }, el);
      return () => ctx.revert();
    }

    let animated = false;
    let hiddenBelowFold = false;
    const unobserve = observeReveal(el, (entry) => {
      if (animated) return;
      if (entry.isIntersecting) {
        animated = true;
        unobserve();
        gsap.fromTo(
          el,
          { y: 24, opacity: hiddenBelowFold ? 0 : 0.01 },
          {
            y: 0,
            opacity: 1,
            duration: 0.58,
            delay,
            ease: 'power3.out',
            clearProps: 'willChange',
          }
        );
      } else if (!hiddenBelowFold) {
        hiddenBelowFold = true;
        gsap.set(el, { y: 24, opacity: 0 });
      }
    });

    const failsafe = window.setTimeout(() => {
      if (!animated) {
        const top = el.getBoundingClientRect().top;
        if (top < window.innerHeight * 1.05) {
          animated = true;
          unobserve();
          gsap.to(el, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' });
        }
      }
    }, 800);

    return () => {
      window.clearTimeout(failsafe);
      unobserve();
      gsap.killTweensOf(el);
    };
  }, [delay, hero, heroReady, reduced]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function ImageReveal({
  children,
  parallax = false,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode;
  parallax?: boolean;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const isDesktop = useFineDesktopPointer();
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);

  const enableParallax = parallax && !reduced && isDesktop;

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner || reduced) return;

    let animated = false;
    let hiddenBelowFold = false;
    const unobserve = observeReveal(outer, (entry) => {
      if (animated) return;
      if (entry.isIntersecting) {
        animated = true;
        unobserve();
        if (hiddenBelowFold) {
          gsap.fromTo(outer, { opacity: 0 }, { opacity: 1, duration: 0.65, delay, ease: 'power2.out' });
        }
        gsap.fromTo(
          inner,
          { scale: enableParallax ? 1.18 : 1.04 },
          { scale: enableParallax ? 1.15 : 1, duration: 0.82, delay, ease: 'power3.out' }
        );
      } else if (!hiddenBelowFold) {
        hiddenBelowFold = true;
        gsap.set(outer, { opacity: 0 });
      }
    });

    let ctx: gsap.Context | null = null;
    if (enableParallax) {
      const rafId = requestAnimationFrame(() => {
        ctx = gsap.context(() => {
          gsap.fromTo(
            inner,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: outer,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }, outer);
      });

      return () => {
        cancelAnimationFrame(rafId);
        unobserve();
        ctx?.revert();
        gsap.killTweensOf([outer, inner]);
      };
    }

    return () => {
      unobserve();
      gsap.killTweensOf([outer, inner]);
    };
  }, [delay, enableParallax, reduced]);

  if (reduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={outerRef} className={`overflow-hidden ${className}`}>
      <div
        ref={innerRef}
        className={`w-full h-full will-change-transform ${enableParallax ? 'scale-[1.15]' : ''}`}
      >
        {children}
      </div>
    </div>
  );
}

export function Magnetic({
  children,
  strength = 0.22,
  className = '',
}: {
  children: React.ReactNode;
  strength?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const isDesktop = useFineDesktopPointer();
  const ref = useRef<HTMLDivElement | null>(null);
  const xTo = useRef<gsap.QuickToFunc | null>(null);
  const yTo = useRef<gsap.QuickToFunc | null>(null);

  const active = !reduced && isDesktop;

  useEffect(() => {
    const el = ref.current;
    if (!el || !active) return;

    xTo.current = gsap.quickTo(el, 'x', { duration: 0.35, ease: 'power3.out' });
    yTo.current = gsap.quickTo(el, 'y', { duration: 0.35, ease: 'power3.out' });

    return () => {
      gsap.set(el, { x: 0, y: 0 });
      xTo.current = null;
      yTo.current = null;
    };
  }, [active]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!active || !ref.current || !xTo.current || !yTo.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * strength;
    xTo.current(dx);
    yTo.current(dy);
  };

  const handleMouseLeave = () => {
    if (!active || !xTo.current || !yTo.current) return;
    xTo.current(0);
    yTo.current(0);
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </div>
  );
}

export function MarqueeStrip({
  text,
  separator = '•',
  className = '',
  itemClassName = '',
}: {
  text: string;
  separator?: string;
  className?: string;
  itemClassName?: string;
}) {
  const items = Array.from({ length: 6 }, (_, i) => i);

  return (
    <div className={`overflow-hidden select-none ${className}`} aria-hidden="true">
      <div className="animate-mp-marquee">
        <div className="flex items-center shrink-0">
          {items.map((i) => (
            <span key={`a-${i}`} className={`inline-flex items-center shrink-0 ${itemClassName}`}>
              <span>{text}</span>
              <span className="mx-8 opacity-40">{separator}</span>
            </span>
          ))}
        </div>
        <div className="flex items-center shrink-0" aria-hidden="true">
          {items.map((i) => (
            <span key={`b-${i}`} className={`inline-flex items-center shrink-0 ${itemClassName}`}>
              <span>{text}</span>
              <span className="mx-8 opacity-40">{separator}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
