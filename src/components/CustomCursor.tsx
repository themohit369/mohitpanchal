import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from '../hooks/usePreferences';

const INTERACTIVE_SELECTOR = 'a, button, [role="button"], [data-cursor]';
const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

export function CustomCursor() {
  const reducedMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [inTextInput, setInTextInput] = useState(false);

  const dotWrapperRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef({ x: -100, y: -100 });
  const posRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined' || !window.matchMedia) {
      setEnabled(false);
      return;
    }
    const mq = window.matchMedia('(pointer: fine) and (hover: hover)');
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, [reducedMotion]);

  useEffect(() => {
    const root = document.documentElement;
    if (enabled) {
      root.classList.add('has-custom-cursor');
    } else {
      root.classList.remove('has-custom-cursor');
      return;
    }

    let rafId = 0;
    const tick = () => {
      posRef.current.x += (targetRef.current.x - posRef.current.x) * 0.32;
      posRef.current.y += (targetRef.current.y - posRef.current.y) * 0.32;
      if (dotWrapperRef.current) {
        dotWrapperRef.current.style.transform = `translate3d(${posRef.current.x}px, ${posRef.current.y}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const onMouseMove = (e: MouseEvent) => {
      targetRef.current.x = e.clientX;
      targetRef.current.y = e.clientY;
      setVisible(true);

      const target = e.target;
      if (!(target instanceof Element)) return;

      const isText = Boolean(target.closest(TEXT_INPUT_SELECTOR));
      setInTextInput(isText);
      if (isText) {
        setHovering(false);
        return;
      }

      setHovering(Boolean(target.closest(INTERACTIVE_SELECTOR)));
    };

    const onMouseLeave = () => {
      setVisible(false);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    return () => {
      cancelAnimationFrame(rafId);
      root.classList.remove('has-custom-cursor');
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[9999] mix-blend-difference"
      style={{
        opacity: visible && !inTextInput ? 1 : 0,
        transition: 'opacity 150ms ease',
      }}
    >
      <div ref={dotWrapperRef} className="fixed top-0 left-0 will-change-transform">
        <div
          className="rounded-full bg-white transition-[width,height,margin] duration-150 ease-out"
          style={{
            width: hovering ? 16 : 10,
            height: hovering ? 16 : 10,
            marginLeft: hovering ? -8 : -5,
            marginTop: hovering ? -8 : -5,
          }}
        />
      </div>
    </div>
  );
}
