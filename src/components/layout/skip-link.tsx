export const MAIN_ID = "main";

// First stop for keyboard users: jumps past the menu to the page content, and shows only while focused
export function SkipLink() {
  return (
    <a href={`#${MAIN_ID}`} className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-50 focus:bg-ink focus:px-5 focus:py-3 focus:text-paper">
      דילוג לתוכן
    </a>
  );
}
