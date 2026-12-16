"use client";

import { RouteError, type RouteErrorProps } from "@/components/ui/route-error";

// Keeps the workspace header in place while a page inside it fails
export default function WorkspaceError(props: RouteErrorProps) {
  return <RouteError {...props} />;
}
