import { dayNumber, niceTicks, plotX, plotY, shortDay } from '@/lib/chart-scale';

// One measure against time, drawn on the server as an SVG. The x axis is the real date (oldest on the
// left), the y axis starts at zero. The values are also listed in a table on the page, so a screen
// reader or a copy of the numbers does not depend on the drawing.

export type Point = { day: string; value: number };

const WIDTH = 320;
const HEIGHT = 180;
const LEFT = 34;
const RIGHT = 12;
const TOP = 12;
const BOTTOM = 28;
const MAX_LABELS = 6;

// Date labels, at most six. The last point is always labelled, and no other label sits closer to it
// than the step, so the two never overlap.
function labelledIndexes(count: number): number[] {
  const every = Math.max(1, Math.ceil(count / MAX_LABELS));
  const last = count - 1;
  const chosen = [last];
  for (let index = 0; index < last; index += every) {
    if (last - index >= every) chosen.push(index);
  }
  return chosen.sort((a, b) => a - b);
}

export function MetricChart({
  title,
  points,
  kind,
  fixedTop,
}: {
  title: string;
  points: Point[];
  kind: 'line' | 'bar';
  fixedTop?: number;
}) {
  if (points.length === 0) return null;
  const plotWidth = WIDTH - LEFT - RIGHT;
  const plotHeight = HEIGHT - TOP - BOTTOM;
  const largest = fixedTop ?? Math.max(0, ...points.map((point) => point.value));
  const scale = niceTicks(largest);
  const first = dayNumber(points[0].day);
  const last = dayNumber(points[points.length - 1].day);
  const barWidth = Math.max(4, Math.min(24, (plotWidth / points.length) * 0.6));
  // A bar is centred on its date, so the first and last dates are pulled in by half a bar width; the
  // bars then stay inside the plot instead of running over the y-axis labels.
  const inset = kind === 'bar' ? barWidth / 2 : 0;
  const x = (day: string) => LEFT + inset + plotX(dayNumber(day), first, last, plotWidth - 2 * inset);
  const y = (value: number) => TOP + plotY(value, scale.top, plotHeight);
  const baseline = TOP + plotHeight;
  const path = points.map((point, index) => `${index === 0 ? 'M' : 'L'}${x(point.day)} ${y(point.value)}`).join(' ');

  return (
    <figure className="rounded-lg border border-line bg-surface p-4">
      <figcaption className="mb-2 text-lg font-semibold">{title}</figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={title} className="h-auto w-full">
        {scale.ticks.map((tick) => (
          <g key={tick}>
            <line x1={LEFT} x2={WIDTH - RIGHT} y1={y(tick)} y2={y(tick)} strokeWidth={1} className="stroke-line" />
            <text x={LEFT - 6} y={y(tick) + 4} textAnchor="end" fontSize={11} className="fill-muted tabular-nums">
              {tick}
            </text>
          </g>
        ))}
        {kind === 'bar'
          ? points.map((point) => (
              <rect
                key={point.day + point.value}
                x={x(point.day) - barWidth / 2}
                y={y(point.value)}
                width={barWidth}
                height={baseline - y(point.value)}
                rx={2}
                className="fill-honey"
              />
            ))
          : null}
        {kind === 'line' ? (
          <>
            <path d={path} fill="none" strokeWidth={2} strokeLinejoin="round" className="stroke-honey" />
            {points.map((point, index) => (
              <circle
                key={`${point.day}-${index}`}
                cx={x(point.day)}
                cy={y(point.value)}
                r={3.5}
                strokeWidth={1.5}
                className="fill-honey stroke-canvas"
              />
            ))}
          </>
        ) : null}
        <line x1={LEFT} x2={WIDTH - RIGHT} y1={baseline} y2={baseline} strokeWidth={1} className="stroke-muted" />
        {labelledIndexes(points.length).map((index) => (
          <text
            key={points[index].day + index}
            x={x(points[index].day)}
            y={baseline + 18}
            textAnchor="middle"
            fontSize={11}
            className="fill-muted tabular-nums"
          >
            {shortDay(points[index].day)}
          </text>
        ))}
      </svg>
    </figure>
  );
}
