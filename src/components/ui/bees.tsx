// Small bees that fly across the page behind its content. Decoration only: the layer is hidden from
// assistive technology, and the animation is switched off for visitors who ask for reduced motion.
const BEES = [
  { top: '12%', width: 26, duration: '16s', delay: '-2s' },
  { top: '30%', width: 20, duration: '21s', delay: '-9s' },
  { top: '56%', width: 30, duration: '18s', delay: '-5s' },
  { top: '78%', width: 22, duration: '24s', delay: '-14s' },
] as const;

export function Bees() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {BEES.map((bee) => (
        <span
          key={bee.top}
          className="bee-fly absolute left-0"
          style={{ top: bee.top, animationDuration: bee.duration, animationDelay: bee.delay }}
        >
          <BeeSvg width={bee.width} />
        </span>
      ))}
    </div>
  );
}

function BeeSvg({ width }: { width: number }) {
  return (
    <svg width={width} height={(width * 28) / 40} viewBox="0 0 40 28">
      <ellipse cx="16" cy="8" rx="7" ry="5" fill="#ffffff" stroke="#a8a29e" strokeWidth="0.6" />
      <ellipse cx="20" cy="16" rx="12" ry="8" fill="#f59e0b" />
      <rect x="13" y="10" width="2.5" height="12" fill="#292524" />
      <rect x="20" y="10" width="2.5" height="12" fill="#292524" />
      <circle cx="29" cy="14" r="1.3" fill="#1c1917" />
    </svg>
  );
}
