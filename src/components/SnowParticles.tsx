import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';

interface ParticleSpec {
  id: number;
  left: number;
  size: number;
  duration: number;
  delay: number;
  drift: number;
  opacity: number;
  isSparkle: boolean;
}

export const SnowParticles: React.FC = () => {
  const { state } = useApp();

  const particles = useMemo<ParticleSpec[]>(() => {
    const items: ParticleSpec[] = [];
    for (let i = 0; i < 22; i++) {
      // Deterministic pseudo-random distribution so it never flickers across renders
      const seed = (i * 9301 + 49297) % 233280;
      const r1 = seed / 233280;
      const r2 = ((seed * 7 + 13) % 233280) / 233280;
      const r3 = ((seed * 19 + 71) % 233280) / 233280;
      items.push({
        id: i,
        left: Math.round(r1 * 98),
        size: i % 5 === 0 ? 4.5 : 2 + r2 * 2.5,
        duration: 11 + r3 * 12,
        delay: -(r2 * 18),
        drift: Math.round((r1 - 0.5) * 44),
        opacity: 0.25 + r2 * 0.4,
        isSparkle: i % 4 === 0,
      });
    }
    return items;
  }, []);

  if (!state.settings.particlesEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="snow-particle"
          style={
            {
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background: p.isSparkle
                ? 'radial-gradient(circle, #ffffff 0%, #67e8f9 65%, transparent 100%)'
                : 'radial-gradient(circle, rgba(240,249,255,0.9) 0%, rgba(56,189,248,0.4) 70%, transparent 100%)',
              boxShadow: p.isSparkle ? '0 0 8px rgba(103, 232, 249, 0.75)' : 'none',
              '--p-dur': `${p.duration}s`,
              '--p-delay': `${p.delay}s`,
              '--p-drift': `${p.drift}px`,
              '--p-opacity': p.opacity,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
};
