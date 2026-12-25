'use client';

import { useEffect, useRef } from 'react';

// A few bees fly about the page behind its content. Each one steers towards a random spot, turns
// to face where it is going, and wobbles a little. The positions are in real pixels of the current
// window, so a bee's heading is right on a phone and on a desktop alike. The layer is decoration:
// hidden from assistive technology, never pointer-events, and hidden entirely under reduced motion.

const BEE_COUNT = 5;
const SIZE = 36;
const MARGIN = 24;
const TOP_SPEED = 90; // pixels a second

type Bee = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  tx: number;
  ty: number;
  retargetAt: number;
  phase: number;
};

function randomBetween(low: number, high: number): number {
  return low + Math.random() * (high - low);
}

function spawn(width: number, height: number, now: number): Bee {
  return {
    x: randomBetween(MARGIN, width - MARGIN),
    y: randomBetween(MARGIN, height - MARGIN),
    vx: 0,
    vy: 0,
    angle: 0,
    tx: randomBetween(MARGIN, width - MARGIN),
    ty: randomBetween(MARGIN, height - MARGIN),
    retargetAt: now + randomBetween(1500, 5000),
    phase: randomBetween(0, Math.PI * 2),
  };
}

// Moves one bee by dt seconds. The bee accelerates towards its target, picks a new target when it
// arrives or when its time is up, and turns gradually towards its direction of travel.
function step(bee: Bee, dt: number, now: number, width: number, height: number): void {
  const reached = Math.hypot(bee.tx - bee.x, bee.ty - bee.y) < 40;
  if (reached || now > bee.retargetAt) {
    bee.tx = randomBetween(MARGIN, width - MARGIN);
    bee.ty = randomBetween(MARGIN, height - MARGIN);
    bee.retargetAt = now + randomBetween(2500, 6500);
  }
  const dx = bee.tx - bee.x;
  const dy = bee.ty - bee.y;
  const distance = Math.hypot(dx, dy) || 1;
  const wanted = Math.min(distance, TOP_SPEED);
  const ease = Math.min(1, dt * 1.6);
  bee.vx += ((dx / distance) * wanted - bee.vx) * ease;
  bee.vy += ((dy / distance) * wanted - bee.vy) * ease;
  bee.x = Math.min(width - MARGIN, Math.max(MARGIN, bee.x + bee.vx * dt));
  bee.y = Math.min(height - MARGIN, Math.max(MARGIN, bee.y + bee.vy * dt));

  // The bee is drawn facing up, so its heading is the direction of travel plus 90 degrees. The turn
  // is taken the short way round, which stops it from spinning when the heading crosses north.
  const heading = (Math.atan2(bee.vy, bee.vx) * 180) / Math.PI + 90;
  const turn = ((heading - bee.angle + 540) % 360) - 180;
  bee.angle += turn * Math.min(1, dt * 5);
}

export function Bees() {
  const beeRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const width = () => window.innerWidth;
    const height = () => window.innerHeight;
    const now = performance.now();
    const bees = Array.from({ length: BEE_COUNT }, () => spawn(width(), height(), now));
    let frame = 0;
    let last = now;

    function tick(time: number) {
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      bees.forEach((bee, index) => {
        step(bee, dt, time, width(), height());
        const element = beeRefs.current[index];
        if (!element) return;
        const wobble = Math.sin(time / 170 + bee.phase) * 3;
        element.style.transform = `translate(${bee.x - SIZE / 2 + wobble}px, ${bee.y - SIZE / 2 - wobble}px) rotate(${bee.angle}deg)`;
      });
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div aria-hidden="true" className="bee-layer pointer-events-none absolute inset-0 overflow-hidden">
      {Array.from({ length: BEE_COUNT }, (_, index) => (
        <span
          key={index}
          ref={(element) => {
            beeRefs.current[index] = element;
          }}
          className="absolute top-0 left-0 will-change-transform"
        >
          <BeeSvg />
        </span>
      ))}
    </div>
  );
}

// A bee seen from above, drawn facing up and symmetric about its middle line.
function BeeSvg() {
  return (
    <svg width={SIZE} height={SIZE} viewBox="0 0 40 40" aria-hidden="true">
      <ellipse cx="11" cy="17" rx="8" ry="5.5" transform="rotate(-25 11 17)" className="fill-ink opacity-60" />
      <ellipse cx="29" cy="17" rx="8" ry="5.5" transform="rotate(25 29 17)" className="fill-ink opacity-60" />
      <ellipse cx="20" cy="23" rx="7" ry="11" className="fill-honey" />
      <path d="M13.5 19h13M13.5 25h13M14.5 30.5h11" strokeWidth="2.6" strokeLinecap="round" className="stroke-canvas" />
      <circle cx="20" cy="9" r="4.5" className="fill-canvas" />
      <path
        d="M18 5.5 15.5 2M22 5.5 24.5 2"
        fill="none"
        strokeWidth="1.2"
        strokeLinecap="round"
        className="stroke-canvas"
      />
    </svg>
  );
}
