import { useEffect, useState } from 'react';

/**
 * Renders a value as mechanical-odometer-style digit wheels, each digit
 * padded to a fixed width. This is the dealership's signature visual: the
 * "units on lot" counter reads like the odometer on a car itself.
 */
export default function Odometer({ value, digits = 4 }) {
  const [display, setDisplay] = useState(0);

  // Animate a quick roll-up to the target value rather than snapping,
  // echoing how a physical odometer wheel turns.
  useEffect(() => {
    let frame;
    const start = display;
    const delta = value - start;
    const duration = 400;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      setDisplay(Math.round(start + delta * progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const padded = String(Math.max(0, display)).padStart(digits, '0').slice(-digits);

  return (
    <div className="flex rounded border border-line bg-charcoal px-2 py-1 shadow-inner">
      {padded.split('').map((digit, i) => (
        <span
          key={i}
          className="gauge-number w-[1ch] text-center text-lg font-semibold text-amber"
        >
          {digit}
        </span>
      ))}
    </div>
  );
}
