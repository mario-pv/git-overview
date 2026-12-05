'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { GlobePoint } from '@/lib/types/globe';
import { useTheme } from '@/lib/context/theme-context';
import { formatNumber } from '@/lib/utils/github-transform';

interface DevGlobeProps {
  points: GlobePoint[];
}

export const DevGlobe: React.FC<DevGlobeProps> = ({ points }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { isDark } = useTheme();
  const [hoveredDev, setHoveredDev] = useState<GlobePoint | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let globe: any;
    let phi = 0;
    let animId: number;

    const sorted = [...points].sort((a, b) => b.followers - a.followers);
    const markers = sorted.slice(0, 80).map((p) => ({
      location: [p.lat, p.lng] as [number, number],
      size: 0.05,
    }));

    import('cobe').then(({ default: createGlobe }) => {
      if (!canvas) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = Math.min(canvas.clientWidth || 600, 800);

      globe = createGlobe(canvas, {
        devicePixelRatio: dpr,
        width: size,
        height: size,
        phi: 0,
        theta: 0.22,
        dark: isDark ? 1 : 0,
        diffuse: isDark ? 1.2 : 1.4,
        mapSamples: 16000,
        mapBrightness: isDark ? 11 : 7,
        baseColor: isDark ? [0.82, 0.86, 0.95] : [0.62, 0.65, 0.72],
        markerColor: isDark ? [0.2, 0.57, 1] : [0.16, 0.43, 0.92],
        glowColor: isDark ? [0.16, 0.23, 0.38] : [0.9, 0.92, 1],
        markers,
      } as any);

      const frame = () => {
        phi += 0.0035;
        if (globe && typeof globe.update === 'function') {
          globe.update({ phi, theta: 0.22, width: size, height: size });
        }
        animId = requestAnimationFrame(frame);
      };
      animId = requestAnimationFrame(frame);
    });

    return () => {
      if (globe) globe.destroy();
      if (animId) cancelAnimationFrame(animId);
    };
  }, [points, isDark]);

  return (
    <div className="relative mx-auto flex flex-col items-center justify-center">
      <div className="relative aspect-square w-full max-w-[650px]">
        <canvas
          ref={canvasRef}
          className="h-full w-full cursor-grab active:cursor-grabbing"
          style={{ width: '100%', height: '100%', contain: 'layout paint size' }}
        />
      </div>

      {/* Dev List preview */}
      <div className="mt-8 w-full max-w-4xl px-4">
        <h3 className="mb-4 text-center text-sm font-semibold uppercase tracking-wider text-[var(--color-text-tertiary)]">
          Featured Global Developers
        </h3>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {points.slice(0, 12).map((dev) => (
            <Link
              key={dev.login}
              href={`/${dev.login}`}
              className="flex items-center gap-2.5 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-bg-secondary)] p-2.5 transition-colors hover:border-[var(--color-border-subtle)] hover:bg-[var(--color-bg-tertiary)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={dev.avatarUrl}
                alt={dev.login}
                className="h-8 w-8 rounded-full border border-[var(--color-border-default)]"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[var(--color-text-primary)]">
                  {dev.name || dev.login}
                </p>
                <p className="truncate text-[11px] text-[var(--color-text-tertiary)]">
                  {dev.location || `@${dev.login}`}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};
