"use client";

import type { Side } from "@/generated/prisma/enums";
import { SIDE_LABELS, SIDES } from "@/lib/candidates";
import { cn } from "@/lib/cn";

// Choice between the two sides, submitted with the form as "side"
export function SidePicker({ side, onChange }: { side: Side; onChange: (side: Side) => void }) {
  return (
    <div role="group" aria-label="בחור או בחורה" className="flex gap-2">
      <input type="hidden" name="side" value={side} />
      {SIDES.map((option) => {
        const selected = option === side;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option)}
            className={cn(
              "border-2 border-ink px-5 py-1.5 font-display text-2xl transition-colors",
              selected ? "bg-ink text-paper" : "bg-paper hover:bg-lime",
            )}
          >
            {SIDE_LABELS[option].one}
          </button>
        );
      })}
    </div>
  );
}
