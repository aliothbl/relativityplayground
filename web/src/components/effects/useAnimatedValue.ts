import { useEffect, useRef, useState } from "react";

/**
 * A number that eases toward `target` with Motion (loaded lazily, P-6). Reduced motion, or a
 * failed animation chunk, jumps straight to the target. Presentation only: callers keep using the
 * target for every number they print.
 */
export function useAnimatedValue(target: number, duration = 0.5): number {
  const [shown, setShown] = useState(target);
  const current = useRef(target);

  useEffect(() => {
    let live = true;
    let controls: { stop: () => void } | undefined;
    const jump = () => {
      current.current = target;
      setShown(target);
    };
    if (current.current === target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      jump();
      return;
    }
    import("motion").then(
      ({ animate }) => {
        if (!live) return;
        controls = animate(current.current, target, {
          duration,
          ease: "easeOut",
          onUpdate: (v) => {
            current.current = v;
            setShown(v);
          },
        });
      },
      () => live && jump(),
    );
    return () => {
      live = false;
      controls?.stop();
    };
  }, [target, duration]);

  return shown;
}
