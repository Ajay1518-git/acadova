import { memo, useEffect, useState } from "react";
import "./FlipClock.css";

const pad = (n) => String(n).padStart(2, "0");

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  !!window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const FLIP_MS = 600; // fold 300ms + unfold 300ms, matches FlipClock.css

/** One two-digit card (hours, minutes or seconds). Flips whenever `value` changes. */
const FlipPanel = memo(function FlipPanel({ value }) {
  const [s, setS] = useState({ prev: value, curr: value, anim: false, key: 0 });

  // a new value arrived: start a flip from the old value to the new one
  useEffect(() => {
    setS((p) =>
      p.curr === value
        ? p
        : { prev: p.curr, curr: value, anim: true, key: p.key + 1 }
    );
  }, [value]);

  // once the flip is over, the bottom half settles on the new value
  useEffect(() => {
    if (!s.anim) return undefined;
    const t = setTimeout(
      () => setS((p) => ({ ...p, prev: p.curr, anim: false })),
      prefersReducedMotion() ? 0 : FLIP_MS
    );
    return () => clearTimeout(t);
  }, [s.key, s.anim]);

  return (
    <div className="flip__panel" aria-hidden="true">
      <div className="flip__face">
        {/* static halves: top already shows the new value, bottom still shows the old one */}
        <div className="flip__half flip__half--top">
          <span className="flip__num">{s.curr}</span>
        </div>
        <div className="flip__half flip__half--bottom">
          <span className="flip__num">{s.prev}</span>
        </div>

        {/* flaps: old top folds down, new bottom unfolds */}
        {s.anim && (
          <>
            <div key={`f${s.key}`} className="flip__half flip__half--top flip__flap flip__flap--front">
              <span className="flip__num">{s.prev}</span>
            </div>
            <div key={`b${s.key}`} className="flip__half flip__half--bottom flip__flap flip__flap--back">
              <span className="flip__num">{s.curr}</span>
            </div>
          </>
        )}

        <div className="flip__hinge" />
      </div>
      <i className="flip__peg flip__peg--l" />
      <i className="flip__peg flip__peg--r" />
    </div>
  );
});

/**
 * 3D mechanical flip clock.
 *
 * Props
 *  - seconds: remaining time in seconds (drive it from your countdown, e.g. useCountdown)
 *  - labels:  show the HOURS / MINUTES / SECONDS plate (default true)
 *  - className: extra class on the root
 */
export default function FlipClock({ seconds, labels = true, className = "" }) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const hh = Math.min(99, Math.floor(total / 3600));
  const mm = Math.floor((total % 3600) / 60);
  const ss = total % 60;

  const spoken = `${hh} hours ${mm} minutes ${ss} seconds remaining`;

  return (
    <div className={`flip ${className}`.trim()} role="timer" aria-label={spoken}>
      <div className="flip__stage">
        <div className="flip__row">
          <FlipPanel value={pad(hh)} />
          <div className="flip__sep" aria-hidden="true"><i /><i /></div>
          <FlipPanel value={pad(mm)} />
          <div className="flip__sep" aria-hidden="true"><i /><i /></div>
          <FlipPanel value={pad(ss)} />
        </div>
        {labels && (
          <div className="flip__plate" aria-hidden="true">
            <span>Hours</span>
            <span>Minutes</span>
            <span>Seconds</span>
          </div>
        )}
      </div>
    </div>
  );
}
