import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef } from "react";

gsap.registerPlugin(useGSAP);

// Follow the real clock. On a slow or throttled screen an animation then skips
// ahead and finishes on time, instead of leaving content half-faded.
gsap.ticker.lagSmoothing(0);

// Every animation sits behind this, so people who turn motion off get none.
const MOTION_OK = "(prefers-reduced-motion: no-preference)";
const EASE = "power3.out";

// Blocks that appear in the same render come in one after another.
let queued = 0;
function nextDelay() {
  const delay = Math.min(queued * 0.07, 0.42);
  if (queued === 0) setTimeout(() => (queued = 0), 0);
  queued += 1;
  return delay;
}

// Fade-and-rise when the element first appears: const ref = useReveal(); <div ref={ref}>
export function useReveal({ y = 18, duration = 0.6 } = {}) {
  const ref = useRef(null);
  const delay = useRef(null);
  useGSAP(() => {
    if (delay.current === null) delay.current = nextDelay();
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(ref.current, {
        autoAlpha: 0,
        y,
        duration,
        delay: delay.current,
        ease: EASE,
        clearProps: "transform,opacity,visibility",
      });
    });
  }, []);
  return ref;
}

// Grows from one edge: bars and meters. origin is a CSS transform-origin.
export function useGrow({ axis = "scaleY", origin = "50% 100%", delay = 0, duration = 0.8 } = {}) {
  const ref = useRef(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(ref.current, { [axis]: 0, transformOrigin: origin, duration, delay, ease: EASE });
    });
  }, []);
  return ref;
}

// A highlight that slides to the active link inside a nav list.
// listRef: the positioned <ul>; pillRef: an absolutely placed element inside it.
// "key" changes whenever the active link or its size may have changed.
export function useSlidingPill(listRef, pillRef, key) {
  const placed = useRef(false);

  useGSAP(() => {
    const list = listRef.current;
    const pill = pillRef.current;
    const active = list?.querySelector('[aria-current="page"]');
    if (!active || active.offsetWidth === 0) {
      gsap.set(pill, { autoAlpha: 0 });
      placed.current = false;
      return;
    }
    const box = { x: active.offsetLeft, y: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight };
    const still = window.matchMedia(MOTION_OK).matches === false;
    if (!placed.current || still) {
      gsap.set(pill, { ...box, autoAlpha: 1 });
    } else {
      gsap.to(pill, { ...box, autoAlpha: 1, duration: 0.45, ease: EASE, overwrite: true });
    }
    placed.current = true;
  }, [key]);

  // Fonts loading or the window resizing moves the links: snap back into place.
  useEffect(() => {
    function snap() {
      const active = listRef.current?.querySelector('[aria-current="page"]');
      if (!active || !pillRef.current) return;
      const visible = active.offsetWidth > 0;
      gsap.set(pillRef.current, {
        x: active.offsetLeft, y: active.offsetTop, width: active.offsetWidth, height: active.offsetHeight,
        autoAlpha: visible ? 1 : 0,
      });
      placed.current = visible;
    }
    window.addEventListener("resize", snap);
    document.fonts?.ready.then(snap);
    return () => window.removeEventListener("resize", snap);
  }, [listRef, pillRef]);
}
