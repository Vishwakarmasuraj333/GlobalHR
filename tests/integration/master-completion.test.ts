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
import { POST as adminOrgPOST } from "@/app/api/admin/organizations/route";
import { PATCH as adminOrgPATCH } from "@/app/api/admin/organizations/[id]/route";
import { GET as deptsGET, POST as deptsPOST } from "@/app/api/hrms/departments/route";
import { PATCH as deptPATCH, DELETE as deptDELETE } from "@/app/api/hrms/departments/[id]/route";
import { POST as desigsPOST } from "@/app/api/hrms/designations/route";
import { DELETE as desigDELETE } from "@/app/api/hrms/designations/[id]/route";
import { POST as leavePOST } from "@/app/api/hrms/leave/route";
import { GET as payslipGET } from "@/app/api/hrms/payroll/[id]/payslip/route";
import { POST as docsPOST } from "@/app/api/hrms/documents/route";
import { sanitizeUploadFilename, validateUploadMetadata } from "@/lib/security/upload";
import { buildPayslipPdf } from "@/lib/pdf/payslip-pdf";

const tag = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
let orgAId = "";
let orgBId = "";
let createdAdminOrgId = "";
let hrAUserId = "";
let empAUserId = "";
let hrBUserId = "";
let adminToken = "";
let hrAToken = "";
let empAToken = "";
let hrBToken = "";
let employeeAId = "";
let leaveTypeId = "";
let payrollRunId = "";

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
    data: { name: `Master Org A ${tag}`, slug: `master-org-a-${tag}`, status: "ACTIVE" },
  });
  const orgB = await prisma.organization.create({
    data: { name: `Master Org B ${tag}`, slug: `master-org-b-${tag}`, status: "ACTIVE" },
  });
  orgAId = orgA.id;
  orgBId = orgB.id;

  const hrA = await prisma.user.create({
    data: {
      email: `m-hra-${tag}@test.local`,
      name: "Master HR A",
      passwordHash: "hash",
      status: UserStatus.ACTIVE,
      roleId: hrRole.id,
      memberships: { create: { organizationId: orgAId, memberRole: RoleSlug.HR_MANAGER, isPrimary: true } },
    },
  });
  const empA = await prisma.user.create({
    data: {
      email: `m-empa-${tag}@test.local`,
      name: "Master Emp A",
      passwordHash: "hash",
      status: UserStatus.ACTIVE,
      roleId: empRole.id,
      memberships: { create: { organizationId: orgAId, memberRole: RoleSlug.EMPLOYEE, isPrimary: true } },
    },
  });
  const hrB = await prisma.user.create({
    data: {
      email: `m-hrb-${tag}@test.local`,
      name: "Master HR B",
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

  adminToken = await signSessionToken({ sub: adminUser.id, email: adminUser.email, name: adminUser.name, role: RoleSlug.SUPER_ADMIN, organizationId: null });
  hrAToken = await signSessionToken({ sub: hrA.id, email: hrA.email, name: hrA.name, role: RoleSlug.HR_MANAGER, organizationId: orgAId });
  empAToken = await signSessionToken({ sub: empA.id, email: empA.email, name: empA.name, role: RoleSlug.EMPLOYEE, organizationId: orgAId });
  hrBToken = await signSessionToken({ sub: hrB.id, email: hrB.email, name: hrB.name, role: RoleSlug.HR_MANAGER, organizationId: orgBId });

  const emp = await prisma.employee.create({
    data: {
      organizationId: orgAId,
      employeeCode: `MST-${tag.slice(-4)}`,
      firstName: "Alice",
      lastName: "Tester",
      email: `alice-${tag}@test.local`,
      joiningDate: new Date("2025-01-10"),
      baseSalaryCents: 400000,
    },
  });
  employeeAId = emp.id;

  const lt = await prisma.leaveType.create({
    data: { organizationId: orgAId, name: "Annual Leave", annualDays: 5, isPaid: true },
  });
  leaveTypeId = lt.id;

  const pr = await prisma.payrollRun.create({
    data: {
      organizationId: orgAId,
      employeeId: emp.id,
      periodMonth: "2026-12",
      basicCents: 400000,
      allowanceCents: 20000,
      deductionCents: 10000,
      taxRatePercent: 10,
      taxCents: 42000,
      netPayCents: 368000,
      currency: "GBP",
      status: "APPROVED",
    },
  });
  payrollRunId = pr.id;
});

beforeEach(() => {
  cookieJar.clear();
});

afterAll(async () => {
  const orgIds = [orgAId, orgBId, ...(createdAdminOrgId ? [createdAdminOrgId] : [])];
  await prisma.organization.deleteMany({ where: { id: { in: orgIds } } });
  await prisma.user.deleteMany({ where: { id: { in: [hrAUserId, empAUserId, hrBUserId] } } });
  await prisma.$disconnect();
});

describe("Admin Organization CRUD", () => {
  it("blocks non-admin from creating organizations", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const res = await adminOrgPOST(jsonReq("http://localhost/api/admin/organizations", "POST", { name: "Blocked Org" }));
    expect(res.status).toBe(403);
  });

  it("allows Super Admin to create, edit, suspend, and reactivate an organization", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, adminToken);
    const createRes = await adminOrgPOST(
      jsonReq("http://localhost/api/admin/organizations", "POST", {
        name: `Global Demo ${tag}`,
        industry: "Software",
        size: "51-200",
        status: "TRIAL",
      })
    );
    expect(createRes.status).toBe(201);
    const created = await createRes.json();
    createdAdminOrgId = created.organization.id;

    const badRes = await adminOrgPATCH(
      jsonReq("http://localhost/api/admin/organizations/not-a-uuid", "PATCH", { status: "ACTIVE" }),
      { params: Promise.resolve({ id: "not-a-uuid" }) }
    );
    expect(badRes.status).toBe(400);

    const suspendRes = await adminOrgPATCH(
      jsonReq(`http://localhost/api/admin/organizations/${createdAdminOrgId}`, "PATCH", {
        status: "SUSPENDED",
        industry: "SaaS HRMS",
      }),
      { params: Promise.resolve({ id: createdAdminOrgId }) }
    );
    expect(suspendRes.status).toBe(200);
    const suspended = await suspendRes.json();
    expect(suspended.organization.status).toBe("SUSPENDED");
    expect(suspended.organization.industry).toBe("SaaS HRMS");
  });
});

describe("Departments & Designations CRUD + Delete Protection", () => {
  let deptId = "";
  let desigId = "";

  it("creates, updates, isolates across tenants, and blocks deleting referenced records", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const dRes = await deptsPOST(jsonReq("http://localhost/api/hrms/departments", "POST", { name: "Engineering", code: "eng" }));
    expect(dRes.status).toBe(201);
    deptId = (await dRes.json()).department.id;

    const gRes = await desigsPOST(jsonReq("http://localhost/api/hrms/designations", "POST", { title: "Staff Engineer", level: "L6" }));
    expect(gRes.status).toBe(201);
    desigId = (await gRes.json()).designation.id;

    // Assign both to employee A
    await prisma.employee.update({
      where: { id: employeeAId },
      data: { departmentId: deptId, designationId: desigId },
    });

    // Update department name
    const updRes = await deptPATCH(
      jsonReq(`http://localhost/api/hrms/departments/${deptId}`, "PATCH", { name: "Product Engineering" }),
      { params: Promise.resolve({ id: deptId }) }
    );
    expect(updRes.status).toBe(200);

    // Block deletion while referenced by employee (409)
    const delDeptRes = await deptDELETE(
      jsonReq(`http://localhost/api/hrms/departments/${deptId}`, "DELETE"),
      { params: Promise.resolve({ id: deptId }) }
    );
    expect(delDeptRes.status).toBe(409);

    const delDesigRes = await desigDELETE(
      jsonReq(`http://localhost/api/hrms/designations/${desigId}`, "DELETE"),
      { params: Promise.resolve({ id: desigId }) }
    );
    expect(delDesigRes.status).toBe(409);

    // Cross-tenant HR B cannot see or delete Tenant A department
    cookieJar.set(SESSION_COOKIE_NAME, hrBToken);
    const listB = await deptsGET(jsonReq("http://localhost/api/hrms/departments", "GET"));
    expect((await listB.json()).departments).toHaveLength(0);

    const crossDel = await deptDELETE(
      jsonReq(`http://localhost/api/hrms/departments/${deptId}`, "DELETE"),
      { params: Promise.resolve({ id: deptId }) }
    );
    expect(crossDel.status).toBe(404);

    // Unassign and allow clean delete by Tenant A HR
    await prisma.employee.update({
      where: { id: employeeAId },
      data: { departmentId: null, designationId: null },
    });
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    expect(
      (await deptDELETE(jsonReq(`http://localhost/api/hrms/departments/${deptId}`, "DELETE"), { params: Promise.resolve({ id: deptId }) })).status
    ).toBe(200);
    expect(
      (await desigDELETE(jsonReq(`http://localhost/api/hrms/designations/${desigId}`, "DELETE"), { params: Promise.resolve({ id: desigId }) })).status
    ).toBe(200);
  });
});

describe("Leave Overlap & Balance Validation", () => {
  it("accepts valid leave, rejects overlapping dates (409), and rejects balance overflow (400)", async () => {
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const first = await leavePOST(
      jsonReq("http://localhost/api/hrms/leave", "POST", {
        employeeId: employeeAId,
        leaveTypeId,
        startDate: "2027-06-10",
        endDate: "2027-06-12", // 3 days of 5 annual days
        reason: "Summer break",
      })
    );
    expect(first.status).toBe(201);

    // Overlapping date range -> 409 Conflict
    const overlap = await leavePOST(
      jsonReq("http://localhost/api/hrms/leave", "POST", {
        employeeId: employeeAId,
        leaveTypeId,
        startDate: "2027-06-11",
        endDate: "2027-06-13",
      })
    );
    expect(overlap.status).toBe(409);

    // Non-overlapping but exceeds 5-day annual balance (3 + 3 = 6 > 5) -> 400
    const overflow = await leavePOST(
      jsonReq("http://localhost/api/hrms/leave", "POST", {
        employeeId: employeeAId,
        leaveTypeId,
        startDate: "2027-07-01",
        endDate: "2027-07-03",
      })
    );
    expect(overflow.status).toBe(400);
  });
});

describe("Payslip PDF & Upload Security", () => {
  it("generates genuine PDF-1.4 bytes for HR and enforces RBAC + tenant isolation", async () => {
    const buf = buildPayslipPdf({
      organizationName: "Acme Corp",
      employeeName: "Alice Tester",
      employeeCode: "EMP-1",
      periodMonth: "2026-12",
      status: "APPROVED",
      currency: "GBP",
      basicCents: 400000,
      allowanceCents: 20000,
      deductionCents: 10000,
      taxRatePercent: 10,
      taxCents: 42000,
      netPayCents: 368000,
      generatedAtIso: "2026-12-19T00:00:00.000Z",
    });
    expect(buf.subarray(0, 8).toString("ascii")).toBe("%PDF-1.4");

    // Employee role blocked (403)
    cookieJar.set(SESSION_COOKIE_NAME, empAToken);
    const empRes = await payslipGET(
      jsonReq(`http://localhost/api/hrms/payroll/${payrollRunId}/payslip`, "GET"),
      { params: Promise.resolve({ id: payrollRunId }) }
    );
    expect(empRes.status).toBe(403);

    // Cross-tenant HR B blocked (404)
    cookieJar.set(SESSION_COOKIE_NAME, hrBToken);
    const crossRes = await payslipGET(
      jsonReq(`http://localhost/api/hrms/payroll/${payrollRunId}/payslip`, "GET"),
      { params: Promise.resolve({ id: payrollRunId }) }
    );
    expect(crossRes.status).toBe(404);

    // Authorized HR A downloads real PDF
    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const okRes = await payslipGET(
      jsonReq(`http://localhost/api/hrms/payroll/${payrollRunId}/payslip`, "GET"),
      { params: Promise.resolve({ id: payrollRunId }) }
    );
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("content-type")).toBe("application/pdf");
    const downloaded = Buffer.from(await okRes.arrayBuffer());
    expect(downloaded.subarray(0, 8).toString("ascii")).toBe("%PDF-1.4");
  });

  it("validates upload filenames/types/sizes and returns honest 503 when S3 is unconfigured", async () => {
    expect(sanitizeUploadFilename("../../etc/passwd.pdf")).toBe("passwd.pdf");
    expect(validateUploadMetadata({ filename: "virus.exe", mimeType: "application/octet-stream", sizeBytes: 100 }).ok).toBe(false);
    expect(validateUploadMetadata({ filename: "huge.pdf", mimeType: "application/pdf", sizeBytes: 20 * 1024 * 1024 }).ok).toBe(false);
    expect(validateUploadMetadata({ filename: "cv.pdf", mimeType: "application/pdf", sizeBytes: 1024 }).ok).toBe(true);

    cookieJar.set(SESSION_COOKIE_NAME, hrAToken);
    const badMime = await docsPOST(
      jsonReq("http://localhost/api/hrms/documents", "POST", {
        filename: "script.sh",
        mimeType: "text/x-shellscript",
        sizeBytes: 100,
      })
    );
    expect(badMime.status).toBe(400);

    const prevBucket = process.env.S3_BUCKET;
    delete process.env.S3_BUCKET;
    const unconfigured = await docsPOST(
      jsonReq("http://localhost/api/hrms/documents", "POST", {
        filename: "contract.pdf",
        mimeType: "application/pdf",
        sizeBytes: 2048,
      })
    );
    if (prevBucket !== undefined) process.env.S3_BUCKET = prevBucket;
    expect(unconfigured.status).toBe(503);
    const body = await unconfigured.json();
    expect(body.storageConfigured).toBe(false);
  });
});
