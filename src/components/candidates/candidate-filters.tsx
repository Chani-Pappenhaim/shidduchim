import Link from "next/link";
import type { Side } from "@/generated/prisma/enums";
import { CANDIDATE_STATUSES, SIDE_LABELS, statusLabel } from "@/lib/candidates";
import { buttonStyles } from "@/components/ui/button-styles";
import { PopoverButton } from "@/components/ui/popover-button";
import { type CandidateFilters as Filters, countFilters, hasFilters } from "@/lib/validation/candidate";

const control = "h-11 border-2 border-ink bg-paper px-3 focus:shadow-[4px_4px_0_0_var(--color-lime)]";

type Props = {
  side: Side;
  filters: Filters;
  clearHref: string;
  // Offered when searching partners for one candidate
  canHideProposed?: boolean;
};

function Range({ label, name, filters, min, max }: { label: string; name: "Age" | "Height"; filters: Filters; min: number; max: number }) {
  const from = `min${name}` as const;
  const to = `max${name}` as const;
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="flex items-center gap-2">
        <input type="number" name={from} min={min} max={max} defaultValue={filters[from]} placeholder="מ-" aria-label={`${label} מ`} className={`${control} w-24`} />
        <span aria-hidden>–</span>
        <input type="number" name={to} min={min} max={max} defaultValue={filters[to]} placeholder="עד" aria-label={`${label} עד`} className={`${control} w-24`} />
      </div>
    </fieldset>
  );
}

function TextFilter({ label, name, filters }: { label: string; name: "city" | "community" | "occupation" | "profession"; filters: Filters }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium">
      {label}
      <input name={name} defaultValue={filters[name]} className={`${control} w-full font-normal`} />
    </label>
  );
}

// Search and filter buttons whose fields open over the cards, below the positioned row that holds the form.
// Plain GET form so filters live in the URL and survive refresh and sharing; out of range values are ignored by the page
export function CandidateFilters({ side, filters, clearHref, canHideProposed = false }: Props) {
  const filterCount = countFilters(filters);
  return (
    <form role="search" noValidate className="flex grow flex-wrap items-center gap-2">
      <input type="hidden" name="side" value={SIDE_LABELS[side].slug} />
      <PopoverButton active={!!filters.q} label={<span className="max-w-40 truncate">{filters.q ? `חיפוש: ${filters.q}` : "חיפוש"}</span>}>
        <div className="flex gap-2">
          <input
            type="search"
            name="q"
            defaultValue={filters.q}
            placeholder={`שם, עיר, ${SIDE_LABELS[side].studies}${side === "FEMALE" ? ", מקצוע" : ""} או קהילה`}
            aria-label="חיפוש"
            className={`${control} min-w-0 flex-1`}
          />
          <button className={buttonStyles("primary", "md")}>חיפוש</button>
        </div>
      </PopoverButton>
      <PopoverButton active={filterCount > 0} label={filterCount > 0 ? `סינון (${filterCount})` : "סינון"}>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            סטטוס
            <select name="status" defaultValue={filters.status ?? ""} className={`${control} w-full font-normal`}>
              <option value="">כל הסטטוסים</option>
              {CANDIDATE_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {statusLabel(status, side)}
                </option>
              ))}
            </select>
          </label>
          <TextFilter label={SIDE_LABELS[side].studies} name="occupation" filters={filters} />
          {side === "FEMALE" && <TextFilter label="מקצוע" name="profession" filters={filters} />}
          <Range label="גיל" name="Age" filters={filters} min={16} max={99} />
          <Range label="גובה (ס״מ)" name="Height" filters={filters} min={120} max={230} />
          <TextFilter label="עיר" name="city" filters={filters} />
          <TextFilter label="קהילה / חוג" name="community" filters={filters} />
          {canHideProposed && (
            <label className="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" name="notProposed" value="1" defaultChecked={!!filters.notProposed} className="size-5 accent-ink" />
              רק מי שעוד לא הוצעו
            </label>
          )}
          <button className={buttonStyles("primary", "md", "sm:col-span-2")}>סינון</button>
        </div>
      </PopoverButton>
      {hasFilters(filters) && (
        <Link href={clearHref} className="px-2 text-sm underline">
          ניקוי
        </Link>
      )}
    </form>
  );
}
