import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';
import { DONUT_CHART_DEFAULTS } from '@/components/common/constants/DonutChart.constants';

export interface DonutSegment {
  id?: string;
  name?: string;
  label?: string;
  percentage: number;
  color: string;
}

export interface DonutChartProps {
  segments: DonutSegment[];
  radius?: number;
  strokeWidth?: number;
  strokeLinecap?: 'butt' | 'round';
  trackClass?: string;
  sizeClass?: string;
  viewBoxSize?: number;
  centerPrimary?: React.ReactNode;
  centerSecondary?: React.ReactNode;
  centerPrimaryClass?: string;
  centerSecondaryClass?: string;
  className?: string;
}

/**
 * @description: Reusable SVG Donut / Ring chart component calculating stroke dash arrays and offsets.
 * @param {DonutChartProps} props - Component properties with segment data and styling
 * @returns {JSX.Element} SVG Donut chart visualization
 */
export const DonutChart: React.FC<DonutChartProps> = ({
  segments,
  radius = DONUT_CHART_DEFAULTS.RADIUS,
  strokeWidth = DONUT_CHART_DEFAULTS.STROKE_WIDTH,
  strokeLinecap = DONUT_CHART_DEFAULTS.STROKE_LINECAP,
  trackClass = DONUT_CHART_DEFAULTS.TRACK_CLASS,
  sizeClass = DONUT_CHART_DEFAULTS.SIZE_CLASS,
  viewBoxSize,
  centerPrimary,
  centerSecondary,
  centerPrimaryClass = DONUT_CHART_DEFAULTS.CENTER_PRIMARY_CLASS,
  centerSecondaryClass = DONUT_CHART_DEFAULTS.CENTER_SECONDARY_CLASS,
  className,
}) => {
  const boxSize = viewBoxSize || (radius + strokeWidth) * 2;
  const center = boxSize / 2;
  const circumference = 2 * Math.PI * radius;

  const computedSegments = useMemo(() => {
    let accumulated = 0;
    return segments.map((segment, index) => {
      const strokeDash = (Math.max(0, segment.percentage) / 100) * circumference;
      const strokeOffset = -((accumulated / 100) * circumference);
      accumulated += Math.max(0, segment.percentage);
      return {
        ...segment,
        key: segment.id || segment.name || segment.label || `seg-${index}`,
        strokeDash,
        strokeOffset,
      };
    });
  }, [segments, circumference]);

  return (
    <div className={cn('relative flex items-center justify-center shrink-0', sizeClass, className)}>
      <svg className="size-full -rotate-90 transform" viewBox={`0 0 ${boxSize} ${boxSize}`}>
        {/* Background Track Ring */}
        <circle
          cx={center}
          cy={center}
          r={radius}
          className={trackClass}
          strokeWidth={strokeWidth}
          fill="transparent"
        />

        {/* Dynamic Color Segments */}
        {computedSegments.map((segment) => (
          <circle
            key={segment.key}
            cx={center}
            cy={center}
            r={radius}
            stroke={segment.color}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={`${segment.strokeDash} ${circumference}`}
            strokeDashoffset={segment.strokeOffset}
            strokeLinecap={strokeLinecap}
            className="transition-all duration-700 ease-out hover:opacity-90"
          />
        ))}
      </svg>

      {/* Center Content / Label */}
      {(centerPrimary !== undefined || centerSecondary !== undefined) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none select-none">
          {centerPrimary !== undefined && (
            <span className={centerPrimaryClass}>{centerPrimary}</span>
          )}
          {centerSecondary !== undefined && (
            <span className={centerSecondaryClass}>{centerSecondary}</span>
          )}
        </div>
      )}
    </div>
  );
};

export default DonutChart;
