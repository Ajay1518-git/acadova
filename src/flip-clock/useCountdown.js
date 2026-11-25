import { useEffect, useRef, useState } from "react";

/**
 * Remaining whole seconds until `endsAt` (epoch ms). Returns 0 when finished or when endsAt is null.
 * It is based on Date.now(), not on counting ticks, so it stays correct when the tab is in
 * the background, the phone sleeps, or the timer is throttled.
 *
 * onDone (optional) is called once when the countdown reaches 0.
 */
export function useCountdown(endsAt, onDone) {
  const calc = () =>
    endsAt == null ? 0 : Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

  const [seconds, setSeconds] = useState(calc);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    if (endsAt == null) {
      setSeconds(0);
      return undefined;
    }

    let timer;
    let finished = false;

    const tick = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setSeconds(left);

      if (left <= 0) {
        if (!finished) {
          finished = true;
          doneRef.current?.();
        }
        return;
      }
      // wait until the displayed second is about to change
      const msLeft = endsAt - Date.now();
      const wait = msLeft - (Math.ceil(msLeft / 1000) - 1) * 1000;
      timer = setTimeout(tick, wait + 20);
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") {
        clearTimeout(timer);
        tick();
      }
    };

    tick();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [endsAt]);

  return seconds;
}
