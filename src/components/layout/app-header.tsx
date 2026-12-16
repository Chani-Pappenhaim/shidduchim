"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutAction } from "@/actions/auth";
import { Wordmark } from "@/components/brand/wordmark";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/dashboard", label: "היום שלי" },
  { href: "/candidates", label: "מועמדים" },
  { href: "/introductions", label: "שידוכים" },
  { href: "/engagements", label: "מאורסים/נשואים" },
  { href: "/weddings", label: "חתונות" },
  { href: "/reminders", label: "תזכורות" },
];

// Top bar that condenses into a floating pill once the page scrolls
// Admins also get a link to the admin pages: usage numbers and feedback
export function AppHeader({ name, isAdmin = false }: { name: string; isAdmin?: boolean }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // The page the mobile menu was opened on; moving to another page closes it
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div aria-hidden className="scroll-progress fixed inset-x-0 top-0 h-1.5 bg-lime" />
      <div
        className={cn(
          "mx-auto flex items-center justify-between gap-4 bg-paper px-4 py-2 transition-all duration-300",
          scrolled ? "max-w-5xl rounded-full border-2 border-ink shadow-pop" : "max-w-7xl border-b-2 border-transparent",
        )}
      >
        <Wordmark href="/dashboard" />
        <nav className={cn("absolute inset-x-3 top-full mt-2 flex-col border-2 border-ink bg-paper p-2 lg:static lg:mt-0 lg:flex lg:flex-row lg:border-0 lg:p-0", open ? "flex" : "hidden")}>
          {NAV.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("px-3 py-2 text-[15px] font-medium transition-colors", active ? "bg-lime" : "hover:bg-mist")}
              >
                {item.label}
              </Link>
            );
          })}
          {/* On phones the profile and admin links live in the menu */}
          <Link href="/profile" className={cn("px-3 py-2 text-[15px] font-medium sm:hidden", pathname === "/profile" ? "bg-lime" : "hover:bg-mist")}>
            הפרופיל שלי
          </Link>
          {isAdmin && (
            <Link href="/admin/stats" className={cn("px-3 py-2 text-[15px] font-medium sm:hidden", pathname.startsWith("/admin") ? "bg-lime" : "hover:bg-mist")}>
              ניהול
            </Link>
          )}
        </nav>
        <div className="flex items-center gap-1">
          {isAdmin && (
            <Link href="/admin/stats" className={cn("hidden px-3 py-2 text-sm hover:bg-mist sm:block", pathname.startsWith("/admin") && "bg-lime")}>
              ניהול
            </Link>
          )}
          <Link href="/profile" className={cn("hidden px-3 py-2 text-sm hover:bg-mist sm:block", pathname === "/profile" && "bg-lime")}>
            {name}
          </Link>
          <form action={logoutAction}>
            <button className="px-3 py-2 text-sm text-muted hover:text-ink">יציאה</button>
          </form>
          <button
            type="button"
            className="px-3 py-2 text-xl lg:hidden"
            aria-label="תפריט"
            aria-expanded={open}
            onClick={() => setOpenOn(open ? null : pathname)}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
