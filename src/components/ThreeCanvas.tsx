import React, { useState, useEffect } from 'react';

/**
 * Lightweight pure-CSS background layer.
 * Replaces the old WebGL/Three.js + post-processing canvas to keep scrolling
 * smooth, GPU usage low, and bundle size small on all devices.
 */
export const ThreeCanvas: React.FC = () => {
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  useEffect(() => {
    const syncTheme = () => {
      const activeTheme = document.documentElement.getAttribute('data-theme');
      setTheme(activeTheme === 'light' ? 'light' : 'dark');
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    return () => observer.disconnect();
  }, []);

  const background =
    theme === 'dark'
      ? `radial-gradient(ellipse 70% 45% at 15% 0%, rgba(45, 212, 191, 0.06), transparent 65%),
         radial-gradient(ellipse 55% 40% at 85% 15%, rgba(56, 189, 248, 0.045), transparent 65%),
         radial-gradient(circle at 1px 1px, rgba(255, 255, 255, 0.03) 1px, transparent 0),
         #05070b`
      : `radial-gradient(ellipse 70% 45% at 15% 0%, rgba(20, 184, 166, 0.08), transparent 65%),
         radial-gradient(ellipse 55% 40% at 85% 15%, rgba(56, 189, 248, 0.06), transparent 65%),
         radial-gradient(circle at 1px 1px, rgba(15, 23, 42, 0.04) 1px, transparent 0),
         #f8fafc`;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: -1,
        pointerEvents: 'none',
        background,
        backgroundSize: '100% 100%, 100% 100%, 32px 32px, 100% 100%',
      }}
    />
  );
};

export default ThreeCanvas;
