import React, { useEffect, useState } from 'react';
import { prefersReducedMotion } from '../utils/motion';

interface LaserScanOverlayProps {
  triggerKey: string;
}

/**
 * Flat 700ms optical scan line across the document viewer on load/switch.
 */
export const LaserScanOverlay: React.FC<LaserScanOverlayProps> = ({
  triggerKey,
}) => {
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    setScanning(true);
    const timer = window.setTimeout(() => {
      setScanning(false);
    }, 900);
    return () => window.clearTimeout(timer);
  }, [triggerKey]);

  if (!scanning) return null;

  return (
    <div
      key={triggerKey}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none overflow-hidden z-40 rounded-lg"
    >
      <div
        className="w-full h-11 forensic-scan-beam flex flex-col justify-end"
        style={{
          background:
            'linear-gradient(to bottom, transparent 0%, rgba(16, 185, 129, 0.16) 78%, rgba(16, 185, 129, 0.72) 100%)',
        }}
      >
        <div
          className="w-full h-[2px] bg-[#10B981]"
          style={{ boxShadow: '0 0 12px rgba(16, 185, 129, 0.85)' }}
        />
      </div>
    </div>
  );
};
