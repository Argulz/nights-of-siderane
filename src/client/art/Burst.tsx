import type { CSSProperties } from 'react';

// Fixed directions: a ring of stars thrown outward when a night is read right.
const RAYS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 2) * 0.17;
  const reach = 92 + (i % 3) * 34;
  return { dx: Math.cos(angle) * reach, dy: Math.sin(angle) * reach * 0.72, delay: (i % 4) * 0.05 };
});

/** The sky answering a right reading. Purely decorative: hidden from assistive technology. */
export const StarBurst = () => (
  <span className="pointer-events-none absolute inset-0" aria-hidden="true">
    {RAYS.map((ray, i) => {
      // custom properties feed the shared "burst" keyframes
      const style: CSSProperties & Record<'--dx' | '--dy', string> = {
        '--dx': `${ray.dx}px`,
        '--dy': `${ray.dy}px`,
        animationDelay: `${ray.delay}s`,
      };
      return <span key={i} className="burst-star" style={style} />;
    })}
  </span>
);
