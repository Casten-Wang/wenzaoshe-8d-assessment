import React from 'react';
import { DimensionId } from '../types/assessment';
import { DimensionIcon } from './DimensionIcon';

interface DimensionEmblemProps {
  id: DimensionId;
  size?: number;
}

const SOFT_3D_PALETTES: Record<
  DimensionId,
  { highlight: string; base: string; shade: string; glow: string }
> = {
  critical: {
    highlight: '#60A5FA',
    base: '#2563EB',
    shade: '#1D4ED8',
    glow: 'rgba(37, 99, 235, 0.28)',
  },
  creativity: {
    highlight: '#FB923C',
    base: '#F97316',
    shade: '#EA580C',
    glow: 'rgba(249, 115, 22, 0.30)',
  },
  communication: {
    highlight: '#38BDF8',
    base: '#0EA5E9',
    shade: '#0284C7',
    glow: 'rgba(14, 165, 233, 0.28)',
  },
  leadership: {
    highlight: '#FBBF24',
    base: '#F59E0B',
    shade: '#D97706',
    glow: 'rgba(245, 158, 11, 0.28)',
  },
  tech: {
    highlight: '#A78BFA',
    base: '#7C3AED',
    shade: '#6D28D9',
    glow: 'rgba(124, 58, 237, 0.28)',
  },
  empathy: {
    highlight: '#F472B6',
    base: '#EC4899',
    shade: '#DB2777',
    glow: 'rgba(236, 72, 153, 0.28)',
  },
  learning: {
    highlight: '#34D399',
    base: '#10B981',
    shade: '#059669',
    glow: 'rgba(16, 185, 129, 0.28)',
  },
  vision: {
    highlight: '#2DD4BF',
    base: '#0D9488',
    shade: '#0F766E',
    glow: 'rgba(13, 148, 136, 0.28)',
  },
};

export const DimensionEmblem: React.FC<DimensionEmblemProps> = ({ id, size = 40 }) => {
  const pal = SOFT_3D_PALETTES[id];
  const radius = Math.round(size * 0.32);
  const iconSize = Math.round(size * 0.48);

  return (
    <span
      aria-hidden="true"
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        borderRadius: radius,
        flexShrink: 0,
        color: '#FFFFFF',
        background: `radial-gradient(circle at 28% 24%, ${pal.highlight} 0%, ${pal.base} 58%, ${pal.shade} 100%)`,
        boxShadow: `0 8px 16px -6px ${pal.glow}, inset 2px 3px 5px rgba(255, 255, 255, 0.45), inset -2px -3px 5px rgba(15, 23, 42, 0.18)`,
      }}
    >
      <span
        style={{
          position: 'absolute',
          top: Math.max(4, Math.round(size * 0.14)),
          left: Math.max(5, Math.round(size * 0.18)),
          width: Math.max(4, Math.round(size * 0.15)),
          height: Math.max(2, Math.round(size * 0.08)),
          borderRadius: '999px',
          background: 'rgba(255, 255, 255, 0.56)',
          transform: 'rotate(-26deg)',
          pointerEvents: 'none',
        }}
      />
      <DimensionIcon id={id} size={iconSize} />
    </span>
  );
};
