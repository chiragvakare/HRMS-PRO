"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="theme-g"
      enableSystem={false}
      themes={["theme-a", "theme-b", "theme-c", "theme-g"]}
    >
      {children}
    </ThemeProvider>
  );
}
