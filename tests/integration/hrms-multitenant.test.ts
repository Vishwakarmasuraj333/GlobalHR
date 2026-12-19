import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { RoleSlug, UserStatus } from "@prisma/client";

const cookieJar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => {
      const value = cookieJar.get(name);
      return value ? { name, value } : undefined;
    },
    set: (opts: { name: string; value: string }) => {
      cookieJar.set(opts.name, opts.value);
    },
    delete: (name: string) => {
      cookieJar.delete(name);
    },
  }),
}));

import { prisma } from "@/lib/db/prisma";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { GET as employeesGET, POST as employeesPOST } from "@/app/api/hrms/employees/route";
import { GET as employeeByIdGET, PATCH as employeeByIdPATCH, DELETE as employeeByIdDELETE } from "@/app/api/hrms/employees/[id]/route";
import { GET as payrollGET, POST as payrollPOST } from "@/app/api/hrms/payroll/route";
import { POST as attendancePOST } from "@/app/api/hrms/attendance/route";
import { GET as ticketsGET, POST as ticketsPOST } from "@/app/api/hrms/tickets/route";
import { PATCH as ticketPATCH } from "@/app/api/hrms/tickets/[id]/route";
import { GET as exportGET } from "@/app/api/hrms/reports/export/route";

const tag = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
let orgAId = "";
let orgBId = "";
let hrAToken = "";
let empAToken = "";
let hrBToken = "";
let adminToken = "";
let hrAUserId = "";
let empAUserId = "";
let hrBUserId = "";
let empCreatedInA = "";
let ticketCreatedInA = "";

function jsonReq(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

beforeAll(async () => {
  const [hrRole, empRole, adminRole] = await Promise.all([
    prisma.role.findUniqueOrThrow({ where: { slug: RoleSlug.HR_MANAGER } }),
    prisma.role.findUniqueOrThrow({ where: { slug: RoleSlug.EMPLOYEE } }),
    prisma.role.findUniqueOrThrow({ where: { slug: RoleSlug.SUPER_ADMIN } }),
  ]);

  const orgA = await prisma.organization.create({
    data: { name: `Tenant A ${tag}`, slug: `tenant-a-${tag}`, status: "ACTIVE" },
  });
  const orgB = await prisma.organization.create({
    data: { name: `Tenant B ${tag}`, slug: `tenant-b-${tag}`, status: "ACTIVE" },
  });
  orgAId = orgA.id;
  orgBId = orgB.id;

  const hrA = await prisma.user.create({
    data: {
      email: `hra-${tag}@test.local`,
      name: "HR Tenant A",
      passwordHash: "hash",
      status: UserStatus.ACTIVE,
      roleId: hrRole.id,
      memberships: { create: { organizationId: orgAId, memberRole: RoleSlug.HR_MANAGER, isPrimary: true } },
    },
  });
  const empA = await prisma.user.create({
    data: {
      email: `empa-${tag}@test.local`,
      name: "Emp Tenant A",
      passwordHash: "hash",
      status: UserStatus.ACTIVE,
      roleId: empRole.id,
      memberships: { create: { organizationId: orgAId, memberRole: RoleSlug.EMPLOYEE, isPrimary: true } },
    },
  });
  const hrB = await prisma.user.create({
    data: {
      email: `hrb-${tag}@test.local`,
      name: "HR Tenant B",
      passwordHash: "hash",
      status: UserStatus.ACTIVE,
      roleId: hrRole.id,
      memberships: { create: { organizationId: orgBId, memberRole: RoleSlug.HR_MANAGER, isPrimary: true } },
    },
  });
  const adminUser = await prisma.user.findFirstOrThrow({ where: { roleId: adminRole.id } });

  hrAUserId = hrA.id;
  empAUserId = empA.id;
  hrBUserId = hrB.id;

  hrAToken = await signSessionToken({ sub: hrA.id, email: hrA.email, name: hrA.name, role: RoleSlug.HR_MANAGER, organizationId: orgAId });
  empAToken = await signSessionToken({ sub: empA.id, email: empA.email, name: empA.name, role: RoleSlug.EMPLOYEE, organizationId: orgAId });
  hrBToken = await signSessionToken({ sub: hrB.id, email: hrB.email, name: hrB.name, role: RoleSlug.HR_MANAGER, organizationId: orgBId });
  adminToken = await signSessionToken({ sub: adminUser.id, email: adminUser.email, name: adminUser.name, role: RoleSlug.SUPER_ADMIN, organizationId: null });
});

beforeEach(() => {
  cookieJar.clear();
});

afterAll(async () => {
  await prisma.organization.deleteMany({ where: { id: { in: [orgAId, orgBId] } } });
  await prisma.user.deleteMany({ where: { id: { in: [hrAUserId, empAUserId, hrBUserId] } } });
  await prisma.$disconnect();
});

describe("Multi-Tenant HRMS Security & CRUD (Real PostgreSQL)", () => {
  it("blocks unauthenticated access to /api/hrms/employees with 401", async () => {
    const res = await employeesGET(new NextRequest("http://localhost:3000/api/hrms/employees"));
    expect(res.status).toBe(401);
  });

  it("denies EMPLOYEE from creating employees (403)", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, empAToken);
    const res = await employeesPOST(
      jsonReq("http://localhost:3000/api/hrms/employees", "POST", {
        firstName: "No",
        lastName: "Access",
        email: `noaccess-${tag}@test.local`,
        joiningDate: "2026-01-01",
      })
    );
    expect(res.status).toBe(403);
  });

  it("allows HR_MANAGER of Tenant A to create employee with salary", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const res = await employeesPOST(
      jsonReq("http://localhost:3000/api/hrms/employees", "POST", {
        firstName: "=FormulaTest",
        lastName: "Worker",
        email: `worker-a-${tag}@test.local`,
        joiningDate: "2026-02-01",
        baseSalaryCents: 500000,
        currency: "GBP",
      })
    );
    expect(res.status).toBe(201);
    const data = await res.json();
    empCreatedInA = data.employee.id;
    expect(data.employee.baseSalaryCents).toBe(500000);
  });

  it("redacts baseSalaryCents when EMPLOYEE lists employees in same tenant", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, empAToken);
    const res = await employeesGET(new NextRequest("http://localhost:3000/api/hrms/employees"));
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.canViewSalary).toBe(false);
    const row = data.employees.find((e: { id: string }) => e.id === empCreatedInA);
    expect(row).toBeDefined();
    expect(row.baseSalaryCents).toBeNull();
  });

  it("strictly isolates Tenant B from reading, updating, or archiving Tenant A employee", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrBToken);
    const r1 = await employeeByIdGET(new NextRequest(`http://localhost:3000/api/hrms/employees/${empCreatedInA}`), {
      params: Promise.resolve({ id: empCreatedInA }),
    });
    const r2 = await employeeByIdPATCH(
      jsonReq(`http://localhost:3000/api/hrms/employees/${empCreatedInA}`, "PATCH", { firstName: "Hacked" }),
      { params: Promise.resolve({ id: empCreatedInA }) }
    );
    const r3 = await employeeByIdDELETE(
      new NextRequest(`http://localhost:3000/api/hrms/employees/${empCreatedInA}`, { method: "DELETE" }),
      { params: Promise.resolve({ id: empCreatedInA }) }
    );
    expect(r1.status).toBe(404);
    expect(r2.status).toBe(404);
    expect(r3.status).toBe(404);
  });

  it("denies EMPLOYEE access to payroll API (403) and computes configurable tax cleanly for HR", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, empAToken);
    expect((await payrollGET(new NextRequest("http://localhost:3000/api/hrms/payroll"))).status).toBe(403);

    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const res = await payrollPOST(
      jsonReq("http://localhost:3000/api/hrms/payroll", "POST", {
        employeeId: empCreatedInA,
        periodMonth: "2026-12",
        basicCents: 400000,
        allowanceCents: 100000,
        deductionCents: 20000,
        taxRatePercent: 20,
        currency: "GBP",
      })
    );
    expect(res.status).toBe(201);
    const body = await res.json();
    // gross = 500000, tax (20%) = 100000, net = 500000 - 20000 - 100000 = 380000
    expect(body.run.taxCents).toBe(100000);
    expect(body.run.netPayCents).toBe(380000);
  });

  it("supports attendance CHECK_IN and CHECK_OUT within tenant", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const ci = await attendancePOST(
      jsonReq("http://localhost:3000/api/hrms/attendance", "POST", {
        employeeId: empCreatedInA,
        workDate: "2026-12-19",
        action: "CHECK_IN",
        status: "PRESENT",
      })
    );
    expect(ci.status).toBe(201);

    const co = await attendancePOST(
      jsonReq("http://localhost:3000/api/hrms/attendance", "POST", {
        employeeId: empCreatedInA,
        workDate: "2026-12-19",
        action: "CHECK_OUT",
        status: "PRESENT",
      })
    );
    expect(co.status).toBe(200);
    const body = await co.json();
    expect(body.record.checkOutAt).not.toBeNull();
  });

  it("hides internal support ticket notes from non-staff tenant users", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const created = await ticketsPOST(
      jsonReq("http://localhost:3000/api/hrms/tickets", "POST", {
        subject: "SSO Question",
        description: "Checking how to configure SAML metadata.",
        priority: "HIGH",
      })
    );
    expect(created.status).toBe(201);
    ticketCreatedInA = (await created.json()).ticket.id;

    // Admin adds an internal note
    cookieJar.set(SESSION_COOKIE_NAME, adminToken);
    const noted = await ticketPATCH(
      jsonReq(`http://localhost:3000/api/hrms/tickets/${ticketCreatedInA}`, "PATCH", {
        replyMessage: "Internal escalation note for ops team",
        isInternal: true,
        status: "PENDING",
      }),
      { params: Promise.resolve({ id: ticketCreatedInA }) }
    );
    expect(noted.status).toBe(200);

    // Tenant user MUST NOT see the internal reply
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const list = await ticketsGET(new NextRequest("http://localhost:3000/api/hrms/tickets"));
    const data = await list.json();
    const myTicket = data.tickets.find((t: { id: string }) => t.id === ticketCreatedInA);
    expect(myTicket.replies.length).toBe(0);
  });

  it("escapes CSV formula injection payloads in employee export", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const res = await exportGET(
      new NextRequest("http://localhost:3000/api/hrms/reports/export?type=employees")
    );
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/csv");
    const csv = await res.text();
    expect(csv).toContain(`"'=FormulaTest"`);
  });

  it("archives Tenant A employee cleanly on DELETE", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const res = await employeeByIdDELETE(
      new NextRequest(`http://localhost:3000/api/hrms/employees/${empCreatedInA}`, { method: "DELETE" }),
      { params: Promise.resolve({ id: empCreatedInA }) }
    );
    expect(res.status).toBe(200);
    expect((await res.json()).employee.status).toBe("ARCHIVED");
  });
});
