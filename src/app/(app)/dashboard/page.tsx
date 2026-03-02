import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendChart } from "@/components/trend-chart";
import { Users, UserCheck, Percent, Plus } from "lucide-react";

export const dynamic = "force-dynamic";

function toDbDate(dateStr: string) {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function dayStr(d: Date) {
  return d.toISOString().slice(0, 10);
}

export default async function DashboardPage() {
  const todayS = dayStr(new Date());
  const yesterdayS = dayStr(new Date(Date.now() - 86400000));

  const today = toDbDate(todayS);
  const yesterday = toDbDate(yesterdayS);

  const totalEmployees = await prisma.employee.count();
  const presentToday = await prisma.attendance.count({ where: { day: today, status: "Present" } });
  const absentToday = await prisma.attendance.count({ where: { day: today, status: "Absent" } });
  const presentYesterday = await prisma.attendance.count({ where: { day: yesterday, status: "Present" } });

  const rate = presentToday + absentToday === 0 ? 0 : (presentToday / (presentToday + absentToday)) * 100;
  const delta = presentToday - presentYesterday;

  // last 7 days present counts
  const last7 = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    return toDbDate(dayStr(d));
  });

  const grouped = await prisma.attendance.groupBy({
    by: ["day", "status"],
    where: {
      day: { gte: last7[0], lte: last7[6] },
      status: "Present",
    },
    _count: { _all: true },
  });

  const points = last7.map((d) => {
    const row = grouped.find((g) => +g.day === +d);
    return row?._count?._all ?? 0;
  });

  const recent = await prisma.attendance.findMany({
    take: 6,
    orderBy: { createdAt: "desc" },
    include: { employee: { select: { fullName: true, employeeCode: true } } },
  });

  return (
    <div className="space-y-6">
      {/* page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground">Quick overview for today.</p>
        </div>

        <Button asChild>
          <Link href="/employees">
            <Plus size={16} />
            Add employee
          </Link>
        </Button>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-2xl bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/60">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm text-muted-foreground">Total Employees</div>
                <div className="mt-2 text-3xl font-semibold">{totalEmployees}</div>
              </div>
              <div className="rounded-xl border bg-background p-2">
                <Users size={18} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/60">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm text-muted-foreground">Present Today</div>
                <div className="mt-2 text-3xl font-semibold">{presentToday}</div>
                <div className="mt-2 text-xs text-muted-foreground">
                  {delta >= 0 ? `+${delta}` : `${delta}`} vs yesterday
                </div>
              </div>
              <div className="rounded-xl border bg-background p-2">
                <UserCheck size={18} />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl bg-card/70 backdrop-blur supports-[backdrop-filter]:bg-card/60">
          <CardContent className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm text-muted-foreground">Attendance Rate</div>
                <div className="mt-2 text-3xl font-semibold">{rate.toFixed(1)}%</div>
                <div className="mt-3 h-2 w-full rounded-full bg-muted">
                  <div
                    className="h-2 rounded-full bg-primary"
                    style={{ width: `${Math.max(0, Math.min(100, rate))}%` }}
                  />
                </div>
              </div>
              <div className="rounded-xl border bg-background p-2">
                <Percent size={18} />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* chart + activity */}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <TrendChart points={points} />

        <div className="rounded-2xl border bg-card/70 p-4 backdrop-blur supports-[backdrop-filter]:bg-card/60">
          <div className="mb-3">
            <div className="text-sm font-semibold">Recent activity</div>
            <div className="text-xs text-muted-foreground">Latest attendance updates</div>
          </div>

          <div className="space-y-2">
            {recent.length === 0 ? (
              <div className="text-sm text-muted-foreground">No activity yet.</div>
            ) : (
              recent.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-xl border bg-background/60 p-3">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-medium">
                      {r.employee.fullName}{" "}
                      <span className="text-xs text-muted-foreground">({r.employee.employeeCode})</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(r.day).toLocaleDateString()} • {new Date(r.createdAt).toLocaleTimeString()}
                    </div>
                  </div>
                  <Badge variant={r.status === "Present" ? "default" : "secondary"}>{r.status}</Badge>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
