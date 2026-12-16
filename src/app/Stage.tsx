import { useEffect, useState, type ReactNode } from 'react';

export const STAGE_WIDTH = 1280;
export const STAGE_HEIGHT = 800;

// The layout viewport, which an on-screen keyboard does not shrink.
const fit = () =>
  Math.min(document.documentElement.clientWidth / STAGE_WIDTH, document.documentElement.clientHeight / STAGE_HEIGHT);

/** A fixed 1280 by 800 screen, scaled to fit. Portrait screens are asked to turn (see app.css). */
export function Stage({ children }: { children: ReactNode }) {
  const [scale, setScale] = useState(fit);

  useEffect(() => {
    const resize = () => setScale(fit());
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  return (
    <>
      <main className="stage" data-stage style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
        {children}
      </main>
      <div className="rotate">
        <p>Please turn your device sideways to play.</p>
      </div>
    </>
  );
}
