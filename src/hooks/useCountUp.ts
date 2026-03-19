import { useEffect, useRef, useState } from 'react';

/**
 * Animates a numeric value toward `target` using an ease-out-cubic curve
 * whenever `target` changes. If a new target arrives mid-animation the
 * counter continues from its current position — no jarring jumps.
 *
 * @param target   - The value to animate toward
 * @param duration - Animation length in milliseconds (default 650ms)
 */
export function useCountUp(target: number, duration = 650): number {
  const [displayed, setDisplayed] = useState(target);

  // Holds the live rendered value so mid-flight interruptions start from
  // the right place without adding `displayed` to the effect dependency array.
  const displayedRef = useRef(target);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    cancelAnimationFrame(frameRef.current);

    const from = displayedRef.current;
    let startTime: number | null = null;

    function tick(now: number) {
      if (startTime === null) startTime = now;
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // ease-out cubic: decelerates toward the target
      const eased = 1 - Math.pow(1 - t, 3);
      const value = from + (target - from) * eased;

      displayedRef.current = value;
      setDisplayed(value);

      if (t < 1) {
        frameRef.current = requestAnimationFrame(tick);
      }
    }

    frameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameRef.current);
  }, [target, duration]);

  return displayed;
}
