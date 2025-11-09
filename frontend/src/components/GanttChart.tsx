import React, { useMemo } from 'react';
import { Group } from '@visx/group';
import { scaleTime, scaleLinear } from '@visx/scale';
import { AxisBottom } from '@visx/axis';
import { Phase } from '../types/project';
import { calculatePhaseCompletion } from '../utils/project';

interface GanttChartProps {
  phases: Phase[];
  milestones: any[];
  width: number;
  height: number;
  margin?: { top: number; right: number; bottom: number; left: number };
}

const defaultMargin = { top: 20, right: 20, bottom: 40, left: 100 };

export default function GanttChart({
  phases,
  milestones,
  width,
  height,
  margin = defaultMargin
}: GanttChartProps) {
  // Calculate dimensions
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  // Calculate date range
  const today = new Date();
  const startDate = useMemo(() => {
    if (!milestones?.length) {
      return new Date();
    }
    const dates = milestones.map(m => new Date(m.due_date));
    const validDates = dates.filter(d => !isNaN(d.getTime()));
    return validDates.length ? new Date(Math.min(...validDates.map(d => d.getTime()))) : new Date();
  }, [milestones]);

  const endDate = useMemo(() => {
    if (!milestones?.length) {
      // Default to 6 months from start if no milestones
      const end = new Date(startDate);
      end.setMonth(end.getMonth() + 6);
      return end;
    }
    const dates = milestones.map(m => new Date(m.due_date));
    const validDates = dates.filter(d => !isNaN(d.getTime()));
    return validDates.length ? new Date(Math.max(...validDates.map(d => d.getTime()))) : new Date(startDate);
  }, [milestones]);

  // Create scales
  const timeScale = useMemo(
    () =>
      scaleTime({
        domain: [startDate, endDate],
        range: [0, innerWidth],
      }),
    [innerWidth, startDate, endDate]
  );

  const yScale = useMemo(
    () =>
      scaleLinear({
        domain: [0, phases.length],
        range: [0, innerHeight],
      }),
    [innerHeight, phases]
  );

  // Calculate bar height
  const barHeight = Math.min(30, (innerHeight / phases.length) - 10);

  return (
    <svg width={width} height={height}>
      <Group left={margin.left} top={margin.top}>
        {/* Render phases */}
        {phases.map((phase, i) => {
          const completion = calculatePhaseCompletion(phase);
          const y = yScale(i) + (yScale(1) - barHeight) / 2;

          return (
            <Group key={phase.id}>
              {/* Phase label */}
              <text
                x={-10}
                y={y + barHeight / 2}
                textAnchor="end"
                dy=".33em"
                fontSize={12}
                fill="#fff"
              >
                {phase.name}
              </text>

              {/* Phase bar background */}
              <rect
                x={0}
                y={y}
                width={innerWidth}
                height={barHeight}
                fill="#374151"
                rx={4}
              />

              {/* Phase progress */}
              <rect
                x={0}
                y={y}
                width={innerWidth * (completion / 100)}
                height={barHeight}
                fill="#996D45"
                rx={4}
              />
            </Group>
          );
        })}

        {/* Render milestones */}
        {milestones.map((milestone, i) => {
          const x = timeScale(new Date(milestone.due_date));
          // Skip rendering if x is NaN
          if (isNaN(x)) return null;
          return (
            <Group key={milestone.id}>
              <line
                x1={x}
                y1={0}
                x2={x}
                y2={innerHeight}
                stroke="#4B5563"
                strokeDasharray="4,4"
              />
              <circle
                cx={x}
                cy={innerHeight + 10}
                r={4}
                fill={milestone.status === 'completed' ? '#10B981' : '#996D45'}
              />
              <text
                x={x}
                y={innerHeight + 25}
                textAnchor="middle"
                fontSize={10}
                fill="#9CA3AF"
                transform={`rotate(-45, ${x}, ${innerHeight + 25})`}
              >
                {milestone.name}
              </text>
            </Group>
          );
        })}

        {/* Today line */}
        <line
          x1={timeScale(today)}
          y1={0}
          x2={timeScale(today)}
          y2={innerHeight}
          stroke="#EF4444"
          strokeWidth={2}
        />

        {/* Time axis */}
        <Group top={innerHeight}>
          <AxisBottom
            scale={timeScale}
            stroke="#4B5563"
            tickStroke="#4B5563"
            tickLabelProps={{
              fill: '#9CA3AF',
              fontSize: 10,
              textAnchor: 'middle',
            }}
          />
        </Group>
      </Group>
    </svg>
  );
}