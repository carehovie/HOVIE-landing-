import { useEffect, useState } from 'react';
import { HovieLogo } from './HovieLogo';

interface IntroOverlayProps {
  skip: boolean;
}

export function IntroOverlay({ skip }: IntroOverlayProps) {
  const [fading, setFading] = useState(false);
  const [mounted, setMounted] = useState(() => {
    if (skip) return false;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });

  useEffect(() => {
    if (!mounted) return;
    const fadeTimer = window.setTimeout(() => setFading(true), 680);
    const removeTimer = window.setTimeout(() => setMounted(false), 1020);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(removeTimer);
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <div className={`intro-overlay ${fading ? 'intro-done' : ''}`} aria-hidden="true">
      <div className="intro-beam" />
      <div className="intro-brand">
        <div className="relative flex items-center justify-center">
          <div className="logo-radial-glow" />
          <HovieLogo sizeClass="hovie-logo-intro" />
        </div>
        <span className="font-display text-4xl leading-none tracking-[0.22em] text-[#F5F5F7] sm:text-5xl">HOVIE</span>
      </div>
    </div>
  );
}
