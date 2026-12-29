"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type TouchEvent } from "react";
import { SLIDES } from "@/lib/slides";
import { DotPicture } from "./dot-picture";
import { Icon, IconLink } from "./icon";
import { ThemePicker } from "./theme-picker";
import { setHash, useHash } from "./use-hash";

const IDLE_MS = 2500;
const SWIPE_PX = 60;

const slideAt = (hash: string) => Math.min(Math.max(Number.parseInt(hash, 10) || 1, 1), SLIDES.length) - 1;
const go = (index: number) => {
  if (index >= 0 && index < SLIDES.length) setHash(String(index + 1), "replace");
};
const toggleFull = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
};

export function Deck() {
  const router = useRouter();
  const at = slideAt(useHash());
  const [idle, setIdle] = useState(false);
  const touch = useRef<{ x: number; y: number }>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const onControl = e.target instanceof Element && e.target.closest("a, button, input");
      const spaceBack = e.key === " " && e.shiftKey && !onControl;
      const forward = !spaceBack && (["ArrowRight", "ArrowDown", "PageDown"].includes(e.key) || (!onControl && [" ", "Enter"].includes(e.key)));
      const back = spaceBack || ["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key);
      if (e.target instanceof HTMLInputElement) return;
      if (forward) go(at + 1);
      else if (back) go(at - 1);
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(SLIDES.length - 1);
      else if (e.key.toLowerCase() === "f") toggleFull();
      // In full screen the browser uses Escape to leave it, and that must not also close the talk.
      else if (e.key === "Escape" && !document.fullscreenElement && !document.querySelector("[popover]:popover-open")) router.push("/#research");
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [at, router]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      setIdle(false);
      clearTimeout(timer);
      timer = setTimeout(() => setIdle(true), IDLE_MS);
    };
    wake();
    window.addEventListener("pointermove", wake);
    window.addEventListener("pointerdown", wake);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
      window.removeEventListener("pointerdown", wake);
    };
  }, []);

  const onTouchEnd = (e: TouchEvent) => {
    if (!touch.current) return;
    const dx = e.changedTouches[0].clientX - touch.current.x;
    const dy = e.changedTouches[0].clientY - touch.current.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy) * 2) go(at + (dx < 0 ? 1 : -1));
  };

  return (
    <main
      className="split deck"
      data-idle={idle}
      onTouchStart={(e) => {
        touch.current = e.touches.length > 1 ? null : { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={onTouchEnd}
    >
      <DotPicture shape={SLIDES[at].shape} />
      {SLIDES.map((s, i) => (
        <section key={s.id} className="text slide" hidden={i !== at} aria-label={`Slide ${i + 1}`}>
          {i === 0 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
          {s.body}
        </section>
      ))}
      <div className="deck-bar">
        <button type="button" className="icon-button" aria-label="Previous slide" disabled={at === 0} onClick={() => go(at - 1)}>
          <Icon name="back" />
        </button>
        <output aria-live="polite">
          {at + 1} of {SLIDES.length}
        </output>
        <button type="button" className="icon-button" aria-label="Next slide" disabled={at === SLIDES.length - 1} onClick={() => go(at + 1)}>
          <Icon name="next" />
        </button>
        <button type="button" className="icon-button" aria-label="Full screen" data-tip="Full screen (F)" onClick={toggleFull}>
          <Icon name="full" />
        </button>
        <ThemePicker />
        <IconLink name="close" label="Leave the talk" href="/#research" />
      </div>
    </main>
  );
}
