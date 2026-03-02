import { PrismaClient, AttendanceStatus } from "@prisma/client";

const prisma = new PrismaClient();

function toDbDate(dateStr: string) {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

async function main() {
  const employees = [
    { employeeCode: "EMP001", fullName: "Aarav Mehta", email: "aarav@company.com", department: "Engineering" },
    { employeeCode: "EMP014", fullName: "Neha Sharma", email: "neha@company.com", department: "Finance" },
    { employeeCode: "EMP020", fullName: "Chirag Vakare", email: "chirag@company.com", department: "Operations" },
  ];

  for (const e of employees) {
    await prisma.employee.upsert({
      where: { employeeCode: e.employeeCode },
      update: {},
      create: e,
    });
  }

  const todayStr = new Date().toISOString().slice(0, 10);
  const today = toDbDate(todayStr);

  const aarav = await prisma.employee.findUnique({ where: { employeeCode: "EMP001" } });
  const neha = await prisma.employee.findUnique({ where: { employeeCode: "EMP014" } });

  if (aarav) {
    await prisma.attendance.upsert({
      where: { employeeId_day: { employeeId: aarav.id, day: today } },
      update: { status: AttendanceStatus.Present },
      create: { employeeId: aarav.id, day: today, status: AttendanceStatus.Present },
    });
  }

  if (neha) {
    await prisma.attendance.upsert({
      where: { employeeId_day: { employeeId: neha.id, day: today } },
      update: { status: AttendanceStatus.Absent },
      create: { employeeId: neha.id, day: today, status: AttendanceStatus.Absent },
    });
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
