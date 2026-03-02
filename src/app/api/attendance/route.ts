import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { AttendanceStatus } from "@prisma/client";

export const runtime = "nodejs";

const markSchema = z.object({
  employeeId: z.string().uuid(),
  day: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(["Present", "Absent"]),
});

function toDbDate(day: string) {
  return new Date(`${day}T00:00:00.000Z`);
}

export async function GET() {
  const data = await prisma.attendance.findMany({
    include: {
      employee: { select: { id: true, fullName: true, employeeCode: true } },
    },
    orderBy: [{ day: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const parsed = markSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ message: "Validation failed", issues: parsed.error.flatten() }, { status: 422 });
  }

  const day = toDbDate(parsed.data.day);
  const status = parsed.data.status === "Present" ? AttendanceStatus.Present : AttendanceStatus.Absent;

  const record = await prisma.attendance.upsert({
    where: { employeeId_day: { employeeId: parsed.data.employeeId, day } },
    update: { status },
    create: { employeeId: parsed.data.employeeId, day, status },
  });

  return NextResponse.json({ ok: true, id: record.id });
}
