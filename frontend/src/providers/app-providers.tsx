"use client";

import type { ReactNode } from "react";

/**
 * App-wide providers (React Query, theme, auth, toast, etc.).
 * Keep provider composition here so the root layout stays clean.
 */
export function AppProviders({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
