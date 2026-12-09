import React, { useMemo } from 'react';
import { DIMENSIONS } from '../data/dimensions';
import { DimensionId } from '../types/assessment';

interface RadarChartProps {
  scores: Record<DimensionId, number>;
  compareScores?: Record<DimensionId, number> | null;
  activeDimension?: DimensionId | null;
  onSelectDimension?: (id: DimensionId) => void;
  size?: number;
}

const RINGS = [20, 40, 60, 80, 100];

export const RadarChart: React.FC<RadarChartProps> = ({
  scores,
  compareScores = null,
  activeDimension = null,
  onSelectDimension,
  size = 410,
}) => {
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = size * 0.31;
  const count = DIMENSIONS.length;

  const getPoint = (index: number, value: number, radiusScale = 1) => {
    const angle = (Math.PI * 2 * index) / count - Math.PI / 2;
    const r = ((maxRadius * Math.max(0, Math.min(100, value))) / 100) * radiusScale;
    return {
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  };

  const mainPolygon = useMemo(
    () =>
      DIMENSIONS.map((dim, i) => {
        const pt = getPoint(i, scores[dim.id] ?? 0);
        return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
      }).join(' '),
    [scores, size]
  );

  const comparePolygon = useMemo(() => {
    if (!compareScores) return '';
    return DIMENSIONS.map((dim, i) => {
      const pt = getPoint(i, compareScores[dim.id] ?? 0);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }).join(' ');
  }, [compareScores, size]);

  return (
    <svg
      className="radar-chart"
      viewBox={`0 0 ${size} ${size}`}
      width="100%"
      style={{ maxWidth: `${size}px` }}
      role={onSelectDimension ? 'group' : 'img'}
      aria-label="少儿科创八维综合素养雷达图"
    >
      <defs>
        <radialGradient id="wzs-radar-fill" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#1E6BFF" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.14" />
        </radialGradient>
      </defs>

      {/* Concentric Octagon Grid Rings */}
      {RINGS.map((ring) => {
        const pts = DIMENSIONS.map((_, i) => {
          const pt = getPoint(i, ring);
          return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
        }).join(' ');
        return (
          <polygon
            key={ring}
            points={pts}
            fill={ring === 100 ? 'rgba(241, 246, 253, 0.55)' : 'none'}
            stroke={ring === 100 ? '#B7C7DF' : '#DDE6F3'}
            strokeWidth={ring === 100 ? 1.5 : 1}
          />
        );
      })}

      {/* Axis Spokes */}
      {DIMENSIONS.map((dim, i) => {
        const outer = getPoint(i, 100);
        const isActive = activeDimension === dim.id;
        return (
          <line
            key={dim.id}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke={isActive ? dim.color : '#D5E0F0'}
            strokeWidth={isActive ? 2.2 : 1.1}
          />
        );
      })}

      {/* Ring Scale Numbers */}
      {[40, 60, 80, 100].map((val) => {
        const pt = getPoint(0, val);
        return (
          <text
            key={val}
            className="radar-scale-label"
            x={pt.x + 6}
            y={pt.y + 4}
            fontSize="10"
            fontFamily="var(--font-num)"
            fontWeight="600"
            fill="#8194AE"
          >
            {val}
          </text>
        );
      })}

      {/* Optional Comparison Polygon */}
      {compareScores && (
        <polygon
          points={comparePolygon}
          fill="rgba(255, 122, 47, 0.12)"
          stroke="#FF7A2F"
          strokeWidth="2.2"
          strokeDasharray="6 4"
        />
      )}

      {/* Primary Score Polygon */}
      <polygon
        points={mainPolygon}
        fill="url(#wzs-radar-fill)"
        stroke="#1E6BFF"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Vertices & Interactive Axis Labels */}
      {DIMENSIONS.map((dim, i) => {
        const score = scores[dim.id] ?? 0;
        const pt = getPoint(i, score);
        const isSideAxis = i === count / 4 || i === (count * 3) / 4;
        const isVerticalAxis = i === 0 || i === count / 2;
        const labelPt = getPoint(i, 100, isSideAxis ? 1.1 : isVerticalAxis ? 1.24 : 1.11);
        const isActive = activeDimension === dim.id;
        const textAnchor = isSideAxis || isVerticalAxis ? 'middle' : labelPt.x > cx ? 'start' : 'end';
        const labelHitWidth = 88;
        const labelHitX = textAnchor === 'middle' ? labelPt.x - labelHitWidth / 2 :
          textAnchor === 'start' ? labelPt.x - 4 : labelPt.x - labelHitWidth + 4;

        return (
          <g
            key={dim.id}
            className={onSelectDimension ? 'radar-dimension-control' : undefined}
            role={onSelectDimension ? 'button' : undefined}
            tabIndex={onSelectDimension ? 0 : undefined}
            aria-label={onSelectDimension ? `${dim.name}，${score}分` : undefined}
            aria-pressed={onSelectDimension ? isActive : undefined}
            onClick={() => onSelectDimension?.(dim.id)}
            onMouseEnter={() => onSelectDimension?.(dim.id)}
            onKeyDown={(event) => {
              if (onSelectDimension && (event.key === 'Enter' || event.key === ' ')) {
                event.preventDefault();
                onSelectDimension(dim.id);
              }
            }}
          >
            {onSelectDimension && (
              <rect
                x={Math.max(0, Math.min(labelHitX, size - labelHitWidth))}
                y={labelPt.y - 36}
                width={labelHitWidth}
                height={66}
                rx={8}
                fill="transparent"
                className="radar-label-target"
              />
            )}
            <circle cx={pt.x} cy={pt.y} r={14} fill="transparent" />
            <circle
              cx={pt.x}
              cy={pt.y}
              r={isActive ? 7.5 : 5.5}
              fill={dim.color}
              stroke="#FFFFFF"
              strokeWidth="2.2"
              style={{ transition: 'r 0.15s ease' }}
            />

            <text
              className="radar-axis-label"
              x={labelPt.x}
              y={labelPt.y - 5}
              textAnchor={textAnchor}
              fontSize="12.5"
              fontWeight={isActive ? '800' : '700'}
              fill={isActive ? dim.color : '#162338'}
              fontFamily="var(--font-sans)"
            >
              {dim.name}
            </text>
            <text
              className="radar-axis-label"
              x={labelPt.x}
              y={labelPt.y + 17}
              textAnchor={textAnchor}
              fontSize="12"
              fontWeight="700"
              fill={dim.color}
              fontFamily="var(--font-num)"
            >
              {score}分
            </text>
          </g>
        );
      })}
    </svg>
  );
};
