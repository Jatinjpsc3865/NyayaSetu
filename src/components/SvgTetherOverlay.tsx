import React, { useEffect, useState } from 'react';

interface TetherGeometry {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  c1X: number;
  c1Y: number;
  c2X: number;
  c2Y: number;
}

interface SvgTetherOverlayProps {
  sourceEl: HTMLElement | null;
  targetEl: HTMLElement | null;
  activeKey: string;
}

/**
 * Flat solid SVG cubic-bezier tether ray bridging across the split-screen gutter.
 */
export const SvgTetherOverlay: React.FC<SvgTetherOverlayProps> = ({
  sourceEl,
  targetEl,
  activeKey,
}) => {
  const [geom, setGeom] = useState<TetherGeometry | null>(null);

  useEffect(() => {
    if (!sourceEl || !targetEl || typeof window === 'undefined') {
      setGeom(null);
      return;
    }

    const updateGeometry = () => {
      if (window.innerWidth < 1024) {
        setGeom(null);
        return;
      }
      const sRect = sourceEl.getBoundingClientRect();
      const tRect = targetEl.getBoundingClientRect();

      if (
        sRect.width === 0 ||
        tRect.width === 0 ||
        tRect.bottom < 64 ||
        tRect.top > window.innerHeight
      ) {
        setGeom(null);
        return;
      }

      const startX = sRect.left;
      const startY = sRect.top + Math.min(36, sRect.height / 2);
      const endX = tRect.right;
      const endY = tRect.top + tRect.height / 2;

      const dx = Math.abs(startX - endX) * 0.45;
      setGeom({
        startX,
        startY,
        endX,
        endY,
        c1X: startX - dx,
        c1Y: startY,
        c2X: endX + dx,
        c2Y: endY,
      });
    };

    updateGeometry();
    let rafId = 0;
    const scheduleUpdate = () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateGeometry);
    };

    window.addEventListener('scroll', scheduleUpdate, true);
    window.addEventListener('resize', scheduleUpdate);
    const timer = window.setTimeout(scheduleUpdate, 180);

    return () => {
      window.removeEventListener('scroll', scheduleUpdate, true);
      window.removeEventListener('resize', scheduleUpdate);
      window.clearTimeout(timer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [sourceEl, targetEl, activeKey]);

  if (!geom) return null;

  const pathData = `M ${geom.startX} ${geom.startY} C ${geom.c1X} ${geom.c1Y}, ${geom.c2X} ${geom.c2Y}, ${geom.endX} ${geom.endY}`;

  return (
    <svg
      key={activeKey}
      aria-hidden="true"
      className="fixed inset-0 w-screen h-screen pointer-events-none z-30"
    >
      <path
        d={pathData}
        fill="none"
        stroke="#0F766E"
        strokeWidth="2"
        strokeLinecap="round"
        className="svg-tether-ray"
      />
      <circle cx={geom.startX} cy={geom.startY} r="4" fill="#0B1F1D" />
      <circle cx={geom.endX} cy={geom.endY} r="4.5" fill="#0F766E" />
    </svg>
  );
};
