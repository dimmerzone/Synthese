import React, { useState } from 'react';

interface GrowthChartProps {
  data: number[];
  glowColor?: string;
  className?: string;
  labels?: string[];
}

export const GrowthChart: React.FC<GrowthChartProps> = ({
  data = [15, 28, 42, 65, 84, 98],
  glowColor = '#FF5722',
  className = '',
  labels = ['Week 1', 'Week 2', 'Launch', 'Scale', 'Optimization', 'Peak ROI']
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const width = 460;
  const height = 180;
  const paddingX = 30;
  const paddingY = 25;

  const minVal = 0;
  const maxVal = 100;

  const points = data.map((val, idx) => {
    const x = paddingX + (idx / (data.length - 1)) * (width - paddingX * 2);
    const y = height - paddingY - ((val - minVal) / (maxVal - minVal)) * (height - paddingY * 2);
    return { x, y, val, label: labels[idx] || `Point ${idx + 1}` };
  });

  // Build smooth bezier SVG path
  let pathD = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const curr = points[i];
    const next = points[i + 1];
    const cp1x = curr.x + (next.x - curr.x) / 2;
    const cp1y = curr.y;
    const cp2x = curr.x + (next.x - curr.x) / 2;
    const cp2y = next.y;
    pathD += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${next.x} ${next.y}`;
  }

  const areaD = `${pathD} L ${points[points.length - 1].x} ${height} L ${points[0].x} ${height} Z`;

  return (
    <div className={`relative w-full overflow-hidden ${className}`}>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          <linearGradient id="chartAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={glowColor} stopOpacity="0.35" />
            <stop offset="60%" stopColor={glowColor} stopOpacity="0.08" />
            <stop offset="100%" stopColor={glowColor} stopOpacity="0.0" />
          </linearGradient>

          <linearGradient id="chartLineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={glowColor} stopOpacity="0.6" />
            <stop offset="70%" stopColor={glowColor} stopOpacity="1" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="1" />
          </linearGradient>

          <filter id="lineGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Subtle grid lines */}
        {[0.25, 0.5, 0.75].map((factor, idx) => (
          <line
            key={idx}
            x1={paddingX}
            y1={paddingY + factor * (height - paddingY * 2)}
            x2={width - paddingX}
            y2={paddingY + factor * (height - paddingY * 2)}
            stroke="rgba(255,255,255,0.06)"
            strokeDasharray="4 4"
          />
        ))}

        {/* Gradient Area */}
        <path d={areaD} fill="url(#chartAreaGrad)" />

        {/* Glowing Main Line */}
        <path
          d={pathD}
          fill="none"
          stroke="url(#chartLineGrad)"
          strokeWidth="3.5"
          strokeLinecap="round"
          filter="url(#lineGlow)"
        />

        {/* Interactive Data Points */}
        {points.map((pt, idx) => (
          <g
            key={idx}
            className="cursor-pointer transition-transform"
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
          >
            <circle
              cx={pt.x}
              cy={pt.y}
              r={hoveredIdx === idx ? 8 : 5}
              fill="#09090b"
              stroke={glowColor}
              strokeWidth="2.5"
              className="transition-all duration-200"
            />
            {hoveredIdx === idx && (
              <circle
                cx={pt.x}
                cy={pt.y}
                r="12"
                fill="none"
                stroke="#fff"
                strokeWidth="1.5"
                className="animate-ping opacity-60"
              />
            )}
          </g>
        ))}
      </svg>

      {/* Floating Info Tooltip */}
      {hoveredIdx !== null && points[hoveredIdx] && (
        <div
          className="absolute -top-3 px-3 py-1 rounded-md text-xs font-mono-code bg-zinc-900 border border-white/20 text-white shadow-xl pointer-events-none transform -translate-x-1/2 flex items-center gap-1.5 z-20"
          style={{
            left: `${(points[hoveredIdx].x / width) * 100}%`
          }}
        >
          <span className="w-2 h-2 rounded-full" style={{ background: glowColor }} />
          <span>{points[hoveredIdx].label}:</span>
          <span className="font-bold text-orange-400">+{points[hoveredIdx].val}% Conversion</span>
        </div>
      )}
    </div>
  );
};
