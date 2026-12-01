"use client";

import { useEffect, useRef } from "react";

/** Furthest an icon drifts from its place, in px, before its own depth factor. */
const STRENGTH = 10;

/**
 * Makes the floating hero icons drift slightly AWAY from the mouse.
 *
 * Renders nothing visible: it sits inside `.integration-widgets-container` and
 * writes `--par-x` / `--par-y` on that container while the mouse moves over the
 * hero section. The icons read them through the CSS `translate` property
 * (app/globals.css), which stacks on top of their float animation.
 */
export function WidgetParallax() {
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = marker.current?.parentElement;
    const section = container?.closest("section");
    if (!container || !section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        container.style.setProperty("--par-x", `${x.toFixed(2)}px`);
        container.style.setProperty("--par-y", `${y.toFixed(2)}px`);
      });
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const box = section.getBoundingClientRect();
      // -1 … 1 from the centre of the hero, then flipped: icons go the other way.
      const nx = ((e.clientX - box.left) / box.width) * 2 - 1;
      const ny = ((e.clientY - box.top) / box.height) * 2 - 1;
      set(-nx * STRENGTH, -ny * STRENGTH);
    };
    const onLeave = () => set(0, 0);

    section.addEventListener("pointermove", onMove);
    section.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(frame);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <span ref={marker} hidden />;
}
