"use client";

import React from "react";

interface Point {
  label: string;
  score: number;
  topic: string;
  date: string;
}

export function ProgressChart({ data }: { data: Point[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-sm text-[var(--text-secondary)] border border-dashed border-[var(--border-hairline)] rounded-xl">
        Завершите первую тренировку, чтобы увидеть график прогресса
      </div>
    );
  }

  const width = 640;
  const height = 200;
  const padX = 36;
  const padY = 22;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const points = data.map((d, i) => {
    const x =
      data.length === 1
        ? padX + innerW / 2
        : padX + (i / (data.length - 1)) * innerW;
    const y = padY + innerH - (Math.max(0, Math.min(100, d.score)) / 100) * innerH;
    return { ...d, x, y };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");
  const areaPath =
    points.length > 1
      ? `M ${points[0].x},${padY + innerH} L ${points
          .map((p) => `${p.x},${p.y}`)
          .join(" L ")} L ${points[points.length - 1].x},${padY + innerH} Z`
      : "";

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-48 overflow-visible"
      >
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = padY + innerH - (tick / 100) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="currentColor"
                className="text-[var(--border-hairline)]"
                strokeDasharray="3 3"
              />
              <text
                x={padX - 8}
                y={y + 3}
                textAnchor="end"
                className="fill-[var(--text-secondary)] text-[10px] font-mono"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {areaPath && (
          <path d={areaPath} fill="var(--accent-primary)" fillOpacity="0.1" />
        )}

        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polyline}
          />
        )}

        {points.map((p, idx) => (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r="4.5"
              fill="var(--bg-surface)"
              stroke="var(--accent-primary)"
              strokeWidth="2.5"
            />
            <text
              x={p.x}
              y={height - 4}
              textAnchor="middle"
              className="fill-[var(--text-secondary)] text-[10px] font-mono"
            >
              {p.date}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
