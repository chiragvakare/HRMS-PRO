import * as React from "react";
import { Sidebar } from "@/components/sidebar";
import { ThemeSwitcher } from "@/components/theme-switcher";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl p-6">
        <div className="grid gap-6 md:grid-cols-[280px_1fr]">
          <div className="md:sticky md:top-6 md:h-[calc(100vh-3rem)]">
            <Sidebar />
          </div>

          <div className="space-y-6">
            <header className="rounded-2xl border bg-card/70 p-4 backdrop-blur supports-[backdrop-filter]:bg-card/60">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-muted-foreground">Assessment Project</div>
                  <div className="text-xl font-semibold tracking-tight">
                    HRMS (Employees + Attendance)
                  </div>
                </div>
                <ThemeSwitcher />
              </div>
            </header>

            <main className="space-y-6">{children}</main>
          </div>
        </div>
      </div>
    </div>
  );
}
