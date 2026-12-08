import { useCallback, useEffect, useRef, useState } from 'react';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useScrollReveal<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    if (revealed || prefersReducedMotion()) {
      setRevealed(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [revealed]);

  return { ref, revealed };
}

/**
 * Scroll-linked vertical parallax via requestAnimationFrame (transform only).
 */
export function useScrollParallax<T extends HTMLElement>(speed = 0.06, maxPx = 24) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId = 0;

    const update = () => {
      const el = ref.current;
      if (!el) return;
      const offset = Math.max(-maxPx, Math.min(maxPx, window.scrollY * speed));
      el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [speed, maxPx]);

  return ref;
}

/**
 * Magnetic pull (±maxPull px translate3d) for primary CTA buttons.
 */
export function useMagneticButton<T extends HTMLElement>(maxPull = 4) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number>(0);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<T>) => {
      if (prefersReducedMotion()) return;
      const el = ref.current;
      if (!el) return;

      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const dx = ((clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * maxPull;
        const dy = ((clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * maxPull;
        el.style.transition = 'transform 80ms linear';
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });
    },
    [maxPull]
  );

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    el.style.transition = 'transform 250ms cubic-bezier(0.22, 1.35, 0.36, 1)';
    el.style.transform = 'translate3d(0, 0, 0)';
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}

/**
 * Tracks pointer coordinates (--mouse-x, --mouse-y) across a card grid via rAF.
 */
export function useGridSpotlight<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number>(0);

  const onMouseMove = useCallback((e: React.MouseEvent<T>) => {
    if (prefersReducedMotion()) return;
    const container = ref.current;
    if (!container) return;
    const clientX = e.clientX;
    const clientY = e.clientY;

    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    rafRef.current = window.requestAnimationFrame(() => {
      const cards = container.querySelectorAll<HTMLElement>('.card-spotlight');
      cards.forEach((card) => {
        const rect = card.getBoundingClientRect();
        const x = `${(clientX - rect.left).toFixed(1)}px`;
        const y = `${(clientY - rect.top).toFixed(1)}px`;
        card.style.setProperty('--mx', x);
        card.style.setProperty('--my', y);
        card.style.setProperty('--mouse-x', x);
        card.style.setProperty('--mouse-y', y);
        card.style.setProperty('--spot-x', x);
        card.style.setProperty('--spot-y', y);
        card.style.setProperty('--spot-opacity', '1');
      });
    });
  }, []);

  const onMouseLeave = useCallback(() => {
    const container = ref.current;
    if (!container) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    const cards = container.querySelectorAll<HTMLElement>('.card-spotlight');
    cards.forEach((card) => {
      card.style.setProperty('--spot-opacity', '0');
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}

/**
 * Computes shared bounding-rect translateX + scaleX for morphing tab indicator pills.
 */
export function useMorphingIndicator(activeKey: string | number) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});
  const [pillStyle, setPillStyle] = useState<{ x: number; scaleX: number; ready: boolean }>({
    x: 0,
    scaleX: 1,
    ready: false,
  });

  useEffect(() => {
    const container = containerRef.current;
    const target = itemRefs.current[String(activeKey)];
    if (!container || !target) return;

    const cRect = container.getBoundingClientRect();
    const tRect = target.getBoundingClientRect();
    if (!cRect.width || !tRect.width) return;

    const baseWidth = cRect.width;
    const x = tRect.left - cRect.left;
    const scaleX = tRect.width / baseWidth;
    setPillStyle({ x, scaleX, ready: true });
  }, [activeKey]);

  const registerItem = useCallback((key: string | number) => {
    return (el: HTMLElement | null) => {
      itemRefs.current[String(key)] = el;
    };
  }, []);

  return { containerRef, registerItem, pillStyle };
}

/**
 * Animates a numeric figure from 0 to `target` over `durationMs` via requestAnimationFrame.
 * Preserves fractional precision for decimal amounts like ₹6,471.65.
 */
export function useCountUp(
  target: number | null,
  durationMs = 500,
  triggerKey?: string
): number | null {
  const [displayValue, setDisplayValue] = useState<number | null>(target);

  useEffect(() => {
    if (target === null || !Number.isFinite(target)) {
      setDisplayValue(null);
      return;
    }

    if (prefersReducedMotion() || target === 0) {
      setDisplayValue(target);
      return;
    }

    const hasDecimals = Math.abs(target - Math.round(target)) >= 0.005;
    let rafId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Exponential/cubic decelerating ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      if (progress >= 1) {
        setDisplayValue(target);
        return;
      }

      setDisplayValue(
        hasDecimals ? Number(current.toFixed(2)) : Math.round(current)
      );
      rafId = window.requestAnimationFrame(step);
    };

    setDisplayValue(0);
    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [target, durationMs, triggerKey]);

  return displayValue;
}

/**
 * Provides GPU-composited 3D cursor-reactive tilt (±maxDeg) and radial specular
 * spotlight coordinates without triggering React re-renders.
 */
export function useCardTilt<T extends HTMLElement>(maxDeg = 2) {
  const ref = useRef<T | null>(null);
  const rafRef = useRef<number>(0);

  const onMouseMove = useCallback(
    (e: React.MouseEvent<T>) => {
      if (prefersReducedMotion()) return;
      const el = ref.current;
      if (!el) return;

      const clientX = e.clientX;
      const clientY = e.clientY;

      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = window.requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;

        const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
        const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));

        const rotateY = (px - 0.5) * 2 * maxDeg;
        const rotateX = (0.5 - py) * 2 * maxDeg;

        el.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
        el.style.transition = 'transform 80ms linear';
        el.style.setProperty('--spot-x', `${(px * 100).toFixed(1)}%`);
        el.style.setProperty('--spot-y', `${(py * 100).toFixed(1)}%`);
        el.style.setProperty('--spot-opacity', '1');
      });
    },
    [maxDeg]
  );

  const onMouseLeave = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    el.style.transition = 'transform 250ms cubic-bezier(0.16, 1, 0.3, 1)';
    el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    el.style.setProperty('--spot-opacity', '0');
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { ref, onMouseMove, onMouseLeave };
}
