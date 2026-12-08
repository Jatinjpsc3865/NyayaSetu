import React from 'react';
import { useScrollParallax } from '../utils/motion';

const CHAKRA_SPOKES = Array.from({ length: 24 }, (_, idx) => idx * 15);

/**
 * Multi-layered "Sovereign Civic Forensics & Luminous Digital Public Infrastructure"
 * fixed atmospheric canvas behind frosted glass surfaces.
 */
export const AuroraBackdrop: React.FC = () => {
  const waveParallaxRef = useScrollParallax<HTMLDivElement>(0.05, 22);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden bg-[#DCE3EC] dark:bg-[#0B111A] transition-colors duration-200"
    >
      {/* Layer 1: Low-Glare Matte Mist Slate & Warm Stone Diagonal Wash */}
      <div
        className="absolute inset-0 dark:opacity-0 transition-opacity duration-200"
        style={{
          background:
            'linear-gradient(135deg, #D5DFDC 0%, #DCE3EC 52%, #E2DFD9 100%)',
        }}
      />
      <div
        className="absolute inset-0 opacity-0 dark:opacity-100 transition-opacity duration-200"
        style={{
          background:
            'linear-gradient(135deg, #091318 0%, #0B111A 52%, #111622 100%)',
        }}
      />

      {/* Layer 2: 3 Low-Glare Slow-Breathing Aurora Orbs (0.18 opacity) */}
      <div
        className="aurora-orb-1 absolute -top-36 -left-32 w-[560px] h-[560px] rounded-full opacity-[0.18] dark:opacity-[0.16]"
        style={{
          background: '#0D9488',
          filter: 'blur(120px)',
        }}
      />
      <div
        className="aurora-orb-2 absolute -top-28 -right-32 w-[560px] h-[560px] rounded-full opacity-[0.18] dark:opacity-[0.16]"
        style={{
          background: '#4F46E5',
          filter: 'blur(120px)',
        }}
      />
      <div
        className="aurora-orb-3 absolute -bottom-44 left-1/2 w-[620px] h-[440px] rounded-full opacity-[0.14] dark:opacity-[0.10]"
        style={{
          background: '#F59E0B',
          filter: 'blur(120px)',
        }}
      />

      {/* Layer 3: Architectural Micro-Dot Telemetry Grid (24px, 6% opacity, vignette) */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(15, 23, 42, 0.06) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
          WebkitMaskImage:
            'radial-gradient(ellipse 85% 75% at 50% 35%, #000 35%, transparent 100%)',
          maskImage:
            'radial-gradient(ellipse 85% 75% at 50% 35%, #000 35%, transparent 100%)',
        }}
      />

      {/* Layer 4: Domain-Themed SVG Art (24-spoke Chakra Watermark + Guilloche Waves at 4.5% opacity) */}
      <div
        ref={waveParallaxRef}
        className="absolute top-0 inset-x-0 h-[480px] opacity-[0.045] dark:opacity-[0.06]"
      >
        <svg
          viewBox="0 0 1440 480"
          preserveAspectRatio="xMidYMin slice"
          className="w-full h-full text-[#0F766E] dark:text-[#2DD4BF]"
        >
          {/* 24-Spoke Geometric Ashoka-Inspired Compass / Chakra Watermark (Upper-Right Horizon) */}
          <g transform="translate(1190, 120)">
            <circle cx="0" cy="0" r="196" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="0" cy="0" r="168" fill="none" stroke="currentColor" strokeWidth="0.9" strokeDasharray="4 6" />
            <circle cx="0" cy="0" r="42" fill="none" stroke="currentColor" strokeWidth="1.2" />
            {CHAKRA_SPOKES.map((deg) => (
              <line
                key={deg}
                x1="0"
                y1="-42"
                x2="0"
                y2="-196"
                stroke="currentColor"
                strokeWidth="1"
                transform={`rotate(${deg})`}
              />
            ))}
          </g>

          {/* Security-Guilloche Topographic Contour Waves */}
          <path
            d="M-80 105 C 240 175, 520 35, 860 120 C 1140 190, 1340 80, 1520 130"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
          <path
            d="M-80 145 C 260 210, 540 70, 880 155 C 1160 225, 1360 115, 1520 165"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M-80 190 C 290 250, 570 115, 910 195 C 1190 265, 1380 155, 1520 205"
            fill="none"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M-80 240 C 320 295, 600 160, 940 240 C 1220 310, 1400 200, 1520 250"
            fill="none"
            stroke="currentColor"
            strokeWidth="0.9"
          />
        </svg>
      </div>
    </div>
  );
};
