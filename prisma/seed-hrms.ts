import {
  PrismaClient,
  EmploymentType,
  EmployeeStatus,
  AttendanceStatus,
  LeaveStatus,
  PayrollStatus,
  VacancyStatus,
  CandidateStage,
  ReviewStatus,
  TicketPriority,
  TicketStatus,
} from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const org = await prisma.organization.findFirst({
    orderBy: { createdAt: "desc" },
  });
  const admin = await prisma.user.findUnique({
    where: { email: process.env.SEED_ADMIN_EMAIL ?? "admin@globalhr.local" },
  });
  const hrUser = await prisma.user.findUnique({
    where: { email: "hr.demo@acme-corp.local" },
  });

  const targetOrg =
    (await prisma.organization.findFirst({
      where: { name: { contains: "Acme", mode: "insensitive" } },
    })) ?? org;

  if (!targetOrg) {
    throw new Error("No organization found. Run `npm run db:seed` first.");
  }

  console.log(`[seed-hrms] Seeding HRMS modules for organization: ${targetOrg.name}`);

  // 1. Departments
  const deptDefs = [
    { name: "People & HR", code: "HR", description: "Talent, payroll & employee relations" },
    { name: "Engineering", code: "ENG", description: "Cloud platform & product engineering" },
    { name: "Operations", code: "OPS", description: "Client onboarding & delivery" },
    { name: "Finance", code: "FIN", description: "Accounting, billing & compliance" },
  ];
  const deptMap = new Map<string, string>();
  for (const d of deptDefs) {
    const rec = await prisma.department.upsert({
      where: { organizationId_name: { organizationId: targetOrg.id, name: d.name } },
      update: {},
      create: { organizationId: targetOrg.id, ...d },
    });
    deptMap.set(d.name, rec.id);
  }

  // 2. Designations
  const desigDefs = [
    { title: "HR Director", level: "Executive" },
    { title: "Senior Software Engineer", level: "Senior" },
    { title: "People Partner", level: "Mid" },
    { title: "Operations Analyst", level: "Mid" },
    { title: "Payroll Specialist", level: "Mid" },
    { title: "QA Engineer", level: "Mid" },
  ];
  const desigMap = new Map<string, string>();
  for (const ds of desigDefs) {
    const rec = await prisma.designation.upsert({
      where: { organizationId_title: { organizationId: targetOrg.id, title: ds.title } },
      update: {},
      create: { organizationId: targetOrg.id, ...ds },
    });
    desigMap.set(ds.title, rec.id);
  }

  // 3. Employees
  const empDefs = [
    {
      employeeCode: "EMP-1001",
      firstName: "Sarah",
      lastName: "Jenkins",
      email: "sarah.jenkins@acme-corp.local",
      phone: "+44 20 7946 0101",
      emergencyContact: "Tom Jenkins (+44 7700 900101)",
      department: "People & HR",
      designation: "HR Director",
      employmentType: EmploymentType.FULL_TIME,
      status: EmployeeStatus.ACTIVE,
      baseSalaryCents: 680000,
      userId: hrUser?.id ?? null,
    },
    {
      employeeCode: "EMP-1002",
      firstName: "Daniel",
      lastName: "Carter",
      email: "daniel.carter@acme-corp.local",
      phone: "+44 20 7946 0102",
      emergencyContact: "Claire Carter (+44 7700 900102)",
      department: "Engineering",
      designation: "Senior Software Engineer",
      employmentType: EmploymentType.FULL_TIME,
      status: EmployeeStatus.ACTIVE,
      baseSalaryCents: 750000,
    },
    {
      employeeCode: "EMP-1003",
      firstName: "Priya",
      lastName: "Nair",
      email: "priya.nair@acme-corp.local",
      phone: "+44 20 7946 0103",
      emergencyContact: "Arjun Nair (+44 7700 900103)",
      department: "People & HR",
      designation: "People Partner",
      employmentType: EmploymentType.FULL_TIME,
      status: EmployeeStatus.ACTIVE,
      baseSalaryCents: 420000,
    },
    {
      employeeCode: "EMP-1004",
      firstName: "Liam",
      lastName: "O'Connor",
      email: "liam.oconnor@acme-corp.local",
      phone: "+44 20 7946 0104",
      emergencyContact: "Maeve O'Connor (+44 7700 900104)",
      department: "Operations",
      designation: "Operations Analyst",
      employmentType: EmploymentType.FULL_TIME,
      status: EmployeeStatus.ON_LEAVE,
      baseSalaryCents: 390000,
    },
    {
      employeeCode: "EMP-1005",
      firstName: "Noah",
      lastName: "Fischer",
      email: "noah.fischer@acme-corp.local",
      phone: "+44 20 7946 0105",
      emergencyContact: "Hannah Fischer (+44 7700 900105)",
      department: "Finance",
      designation: "Payroll Specialist",
      employmentType: EmploymentType.FULL_TIME,
      status: EmployeeStatus.ACTIVE,
      baseSalaryCents: 460000,
    },
    {
      employeeCode: "EMP-1006",
      firstName: "Aisha",
      lastName: "Rahman",
      email: "aisha.rahman@acme-corp.local",
      phone: "+44 20 7946 0106",
      emergencyContact: "Tariq Rahman (+44 7700 900106)",
      department: "Engineering",
      designation: "QA Engineer",
      employmentType: EmploymentType.CONTRACT,
      status: EmployeeStatus.PROBATION,
      baseSalaryCents: 410000,
    },
  ];

  const employees = [];
  for (const e of empDefs) {
    const existingByUser = e.userId
      ? await prisma.employee.findUnique({ where: { userId: e.userId } })
      : null;
    const rec =
      existingByUser ??
      (await prisma.employee.upsert({
        where: {
          organizationId_employeeCode: {
            organizationId: targetOrg.id,
            employeeCode: e.employeeCode,
          },
        },
        update: {},
        create: {
          organizationId: targetOrg.id,
          userId: e.userId ?? null,
          employeeCode: e.employeeCode,
          firstName: e.firstName,
          lastName: e.lastName,
          email: e.email,
          phone: e.phone,
          emergencyContact: e.emergencyContact,
          departmentId: deptMap.get(e.department)!,
          designationId: desigMap.get(e.designation)!,
          joiningDate: new Date("2025-03-01"),
          employmentType: e.employmentType,
          status: e.status,
          baseSalaryCents: e.baseSalaryCents,
          currency: "GBP",
        },
      }));
    employees.push(rec);
  }

  // 4. Attendance (today)
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const statuses: AttendanceStatus[] = [
    AttendanceStatus.PRESENT,
    AttendanceStatus.REMOTE,
    AttendanceStatus.PRESENT,
    AttendanceStatus.ABSENT,
    AttendanceStatus.LATE,
    AttendanceStatus.PRESENT,
  ];
  for (let i = 0; i < employees.length; i++) {
    const emp = employees[i];
    const st = statuses[i] ?? AttendanceStatus.PRESENT;
    await prisma.attendanceRecord.upsert({
      where: { employeeId_workDate: { employeeId: emp.id, workDate: today } },
      update: {},
      create: {
        organizationId: targetOrg.id,
        employeeId: emp.id,
        workDate: today,
        checkInAt: st === AttendanceStatus.ABSENT ? null : new Date(today.getTime() + (st === AttendanceStatus.LATE ? 9.75 : 9) * 3600_000),
        checkOutAt: st === AttendanceStatus.ABSENT ? null : new Date(today.getTime() + 17.5 * 3600_000),
        workedMinutes: st === AttendanceStatus.ABSENT ? 0 : st === AttendanceStatus.LATE ? 465 : 510,
        overtimeMinutes: i === 1 ? 45 : 0,
        status: st,
      },
    });
  }

  // 5. Leave Types & Holidays
  const leaveDefs = [
    { name: "Annual Leave", annualDays: 25, isPaid: true },
    { name: "Sick Leave", annualDays: 10, isPaid: true },
    { name: "Casual Leave", annualDays: 5, isPaid: true },
    { name: "Unpaid Leave", annualDays: 15, isPaid: false },
  ];
  const leaveMap = new Map<string, string>();
  for (const lt of leaveDefs) {
    const rec = await prisma.leaveType.upsert({
      where: { organizationId_name: { organizationId: targetOrg.id, name: lt.name } },
      update: {},
      create: { organizationId: targetOrg.id, ...lt },
    });
    leaveMap.set(lt.name, rec.id);
  }

  const holidayDefs = [
    { name: "New Year's Day", date: new Date("2027-01-01"), region: "UK" },
    { name: "Good Friday", date: new Date("2027-03-26"), region: "UK" },
    { name: "Early May Bank Holiday", date: new Date("2027-05-03"), region: "UK" },
    { name: "Christmas Day", date: new Date("2026-12-25"), region: "UK" },
  ];
  for (const h of holidayDefs) {
    await prisma.holiday.upsert({
      where: {
        organizationId_name_date: {
          organizationId: targetOrg.id,
          name: h.name,
          date: h.date,
        },
      },
      update: {},
      create: { organizationId: targetOrg.id, ...h },
    });
  }

  const existingLeave = await prisma.leaveApplication.count({
    where: { organizationId: targetOrg.id },
  });
  if (existingLeave === 0 && employees[2] && employees[3]) {
    await prisma.leaveApplication.createMany({
      data: [
        {
          organizationId: targetOrg.id,
          employeeId: employees[2].id,
          leaveTypeId: leaveMap.get("Annual Leave")!,
          startDate: new Date("2027-01-11"),
          endDate: new Date("2027-01-15"),
          days: 5,
          reason: "Family trip planned in advance.",
          status: LeaveStatus.PENDING,
        },
        {
          organizationId: targetOrg.id,
          employeeId: employees[3].id,
          leaveTypeId: leaveMap.get("Sick Leave")!,
          startDate: today,
          endDate: today,
          days: 1,
          reason: "GP appointment and recovery day.",
          status: LeaveStatus.APPROVED,
          reviewedAt: new Date(),
        },
      ],
    });
  }

  // 6. Payroll run (configurable tax rate — 0% default demo; admins set applicable rate)
  const period = `${today.getUTCFullYear()}-${String(today.getUTCMonth() + 1).padStart(2, "0")}`;
  for (const emp of employees.slice(0, 4)) {
    const basic = emp.baseSalaryCents ?? 400000;
    const allowances = 25000;
    const deductions = 10000;
    const gross = basic + allowances;
    const taxRate = 0; // Configurable per jurisdiction — no invented statutory tax rule
    const taxCents = 0;
    await prisma.payrollRun.upsert({
      where: { employeeId_periodMonth: { employeeId: emp.id, periodMonth: period } },
      update: {},
      create: {
        organizationId: targetOrg.id,
        employeeId: emp.id,
        periodMonth: period,
        basicCents: basic,
        allowanceCents: allowances,
        deductionCents: deductions,
        taxRatePercent: taxRate,
        taxCents,
        netPayCents: gross - deductions - taxCents,
        currency: "GBP",
        status: PayrollStatus.DRAFT,
      },
    });
  }

  // 7. Recruitment
  const existingVac = await prisma.jobVacancy.findFirst({
    where: { organizationId: targetOrg.id },
  });
  if (!existingVac) {
    const vac = await prisma.jobVacancy.create({
      data: {
        organizationId: targetOrg.id,
        departmentId: deptMap.get("Engineering")!,
        title: "Full-Stack TypeScript Engineer",
        location: "London / Hybrid",
        description: "Build scalable multi-tenant HR workflows with Next.js & PostgreSQL.",
        status: VacancyStatus.OPEN,
      },
    });
    const cand = await prisma.candidate.create({
      data: {
        organizationId: targetOrg.id,
        vacancyId: vac.id,
        fullName: "Olivia Bennett",
        email: "olivia.bennett@candidates.example",
        phone: "+44 7700 900888",
        stage: CandidateStage.INTERVIEW,
        notes: "Strong Next.js and Prisma portfolio.",
      },
    });
    await prisma.interview.create({
      data: {
        organizationId: targetOrg.id,
        candidateId: cand.id,
        scheduledAt: new Date(Date.now() + 2 * 86_400_000),
        interviewer: "Daniel Carter",
        feedback: "Technical screen passed cleanly.",
        rating: 5,
      },
    });
  }

  // 8. Performance Review
  const existingRev = await prisma.performanceReview.count({
    where: { organizationId: targetOrg.id },
  });
  if (existingRev === 0 && employees[1]) {
    await prisma.performanceReview.create({
      data: {
        organizationId: targetOrg.id,
        employeeId: employees[1].id,
        cycle: "FY 2026 H2",
        goals: "Deliver multi-tenant HRMS APIs with 90%+ test coverage.",
        selfAssessment: "Shipped core RBAC, security hardening, and full test suite.",
        managerNote: "Consistent technical leadership across backend & UI.",
        rating: 5,
        status: ReviewStatus.COMPLETED,
      },
    });
  }

  // 9. Support Ticket & Notification
  const actorId = hrUser?.id ?? admin?.id;
  if (actorId) {
    const existingTicket = await prisma.supportTicket.count({
      where: { organizationId: targetOrg.id },
    });
    if (existingTicket === 0) {
      const t = await prisma.supportTicket.create({
        data: {
          organizationId: targetOrg.id,
          createdById: actorId,
          assignedToId: admin?.id ?? null,
          subject: "Configure biometric clock-in terminal sync",
          description: "Requesting guidance to connect our London office attendance reader.",
          priority: TicketPriority.HIGH,
          status: TicketStatus.OPEN,
        },
      });
      await prisma.ticketReply.create({
        data: {
          ticketId: t.id,
          authorId: admin?.id ?? actorId,
          message: "Received — our support engineer will share setup steps within 48 hours.",
          isInternal: false,
        },
      });
    }

    const existingNotif = await prisma.notification.count({
      where: { userId: actorId },
    });
    if (existingNotif === 0) {
      await prisma.notification.create({
        data: {
          organizationId: targetOrg.id,
          userId: actorId,
          title: "Welcome to Global HR Enterprise HRMS",
          message:
            "Your multi-tenant HR workspace is ready with Employees, Attendance, Leave, Payroll, Recruitment, Performance, Support & Reports.",
          category: "SYSTEM",
          linkHref: "/hrms",
        },
      });
    }
  }

  console.log("[seed-hrms] Completed idempotent HRMS seeding.");
}

main()
  .catch((err) => {
    console.error("[seed-hrms] Error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
