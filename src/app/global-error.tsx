"use client";

import "@fontsource-variable/rubik/wght.css";
import "./globals.css";
import { RouteError, type RouteErrorProps } from "@/components/ui/route-error";

// Replaces the whole page when even the root layout fails, so it brings its own html and body
export default function GlobalError(props: RouteErrorProps) {
  return (
    <html lang="he" dir="rtl">
      <body className="min-h-dvh">
        <RouteError {...props} />
      </body>
    </html>
  );
}
