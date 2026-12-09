import React, { useEffect, useRef, useState } from 'react';
import { usePortfolioState } from '../hooks/usePortfolioState';

interface RevealProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: 'div' | 'section' | 'article' | 'header' | 'footer';
}

export function Reveal({
  children,
  delay = 0,
  y = 16,
  className = '',
  as: Tag = 'div',
}: RevealProps) {
  const { wcag } = usePortfolioState();
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(wcag.reducedMotion);

  useEffect(() => {
    if (wcag.reducedMotion) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [wcag.reducedMotion]);

  return (
    <Tag
      ref={ref as never}
      className={className}
      style={
        wcag.reducedMotion
          ? undefined
          : {
              opacity: visible ? 1 : 0,
              transform: visible ? 'translate3d(0, 0, 0)' : `translate3d(0, ${y}px, 0)`,
              transition: `opacity 480ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform 480ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
            }
      }
    >
      {children}
    </Tag>
  );
}

interface RevealLinesProps {
  lines: string[];
  className?: string;
  lineClassName?: string;
  as?: 'h1' | 'h2' | 'h3';
  dataSpec?: string;
}

export function RevealLines({
  lines,
  className = '',
  lineClassName = '',
  as: Tag = 'h1',
  dataSpec,
}: RevealLinesProps) {
  const { wcag } = usePortfolioState();
  const [mounted, setMounted] = useState(wcag.reducedMotion);
  const [settled, setSettled] = useState(wcag.reducedMotion);

  useEffect(() => {
    if (wcag.reducedMotion) {
      setMounted(true);
      setSettled(true);
      return;
    }
    const id = window.requestAnimationFrame(() => setMounted(true));
    const timer = window.setTimeout(() => setSettled(true), 700);
    return () => {
      window.cancelAnimationFrame(id);
      window.clearTimeout(timer);
    };
  }, [wcag.reducedMotion]);

  return (
    <Tag className={className} data-spec={dataSpec}>
      {lines.map((line, i) => (
        <span
          key={line + i}
          className={`block py-[0.12em] -my-[0.12em] px-[0.04em] -mx-[0.04em] ${
            settled ? 'overflow-visible' : 'overflow-hidden'
          }`}
        >
          <span
            className={`block ${lineClassName}`}
            style={
              wcag.reducedMotion
                ? undefined
                : {
                    transform: mounted ? 'translate3d(0, 0, 0)' : 'translate3d(0, 108%, 0)',
                    opacity: mounted ? 1 : 0,
                    transition: `transform 560ms cubic-bezier(0.22, 1, 0.36, 1) ${i * 75}ms, opacity 420ms ease ${i * 75}ms`,
                  }
            }
          >
            {line}
          </span>
        </span>
      ))}
    </Tag>
  );
}
