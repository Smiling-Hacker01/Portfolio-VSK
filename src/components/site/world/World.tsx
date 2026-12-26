import { useEffect, useRef, useState, type ReactNode } from 'react';

/**
 * A 3D world that stays on screen while its children scroll over it.
 * Children marked `data-stop` are the places the camera visits.
 */
export function World({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isGone = false;
    let destroy: (() => void) | undefined;
    // Three.js is large, so it loads after the text is on screen. Without WebGL the page is simply text.
    import('./scene')
      .then(({ createWorld }) => {
        if (isGone) return;
        const stops = root.current!.querySelectorAll<HTMLElement>('[data-stop]');
        destroy = createWorld(canvas.current!, [...stops]);
        setIsReady(true);
      })
      .catch(() => {});
    return () => {
      isGone = true;
      destroy?.();
    };
  }, []);

  return (
    <div ref={root} className="relative">
      {/* As tall as the children, so the canvas leaves the screen with the last of them. */}
      <div className="absolute inset-0">
        <div className="sticky top-0 h-svh overflow-hidden">
          <canvas
            ref={canvas}
            aria-hidden
            className={`size-full transition-opacity duration-1000 ${isReady ? 'opacity-100' : 'opacity-0'}`}
          />
          <div aria-hidden className="world-shade absolute inset-0" />
        </div>
        {/* The world fades into the page where it ends. */}
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-64 bg-linear-to-t from-ground to-transparent" />
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
