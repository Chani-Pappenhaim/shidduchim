"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";

const TYPE_MS = 55;
const HOLD_MS = 2200;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function watchReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

// Types out each phrase in turn, followed by a blinking cursor, with a button that pauses it
// Screen readers get all the phrases at once; visitors who prefer less motion get one still phrase
export function Typewriter({ phrases, className }: { phrases: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [length, setLength] = useState(0);
  const [paused, setPaused] = useState(false);
  const still = useSyncExternalStore(watchReducedMotion, () => window.matchMedia(REDUCED_MOTION).matches, () => false);
  const phrase = phrases[index];

  useEffect(() => {
    if (paused || still) return;
    const done = length >= phrase.length;
    const timer = setTimeout(
      () => {
        if (!done) return setLength(length + 1);
        setIndex((index + 1) % phrases.length);
        setLength(0);
      },
      done ? HOLD_MS : TYPE_MS,
    );
    return () => clearTimeout(timer);
  }, [length, phrase, index, phrases.length, paused, still]);

  return (
    <div>
      <p className="sr-only">{phrases.join(". ")}</p>
      <p aria-hidden className={className}>
        {still ? phrase : phrase.slice(0, length)}
        <span className={cn(!paused && !still && "animate-blink")}>_</span>
      </p>
      {!still && (
        <button type="button" onClick={() => setPaused(!paused)} className="mt-6 text-sm font-medium underline underline-offset-4">
          {paused ? "הפעלת האנימציה" : "עצירת האנימציה"}
        </button>
      )}
    </div>
  );
}
