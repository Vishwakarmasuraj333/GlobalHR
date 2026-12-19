import { z } from "zod";

export const departmentSchema = z.object({
  name: z.string().trim().min(2).max(120),
  code: z.string().trim().max(24).optional(),
  description: z.string().trim().max(500).optional(),
});

export const employeeCreateSchema = z.object({
  employeeCode: z.string().trim().min(2).max(40).optional(),
  firstName: z.string().trim().min(1, "First name is required.").max(80),
  lastName: z.string().trim().min(1, "Last name is required.").max(80),
  email: z.string().trim().email("Valid email is required.").max(255),
  phone: z.string().trim().max(40).optional(),
  emergencyContact: z.string().trim().max(180).optional(),
  departmentId: z.string().uuid().optional().or(z.literal("")),
  designationId: z.string().uuid().optional().or(z.literal("")),
  joiningDate: z.string().min(4),
  employmentType: z.enum(["FULL_TIME", "PART_TIME", "CONTRACT", "INTERN"]).default("FULL_TIME"),
  status: z.enum(["ACTIVE", "ON_LEAVE", "PROBATION", "ARCHIVED"]).default("ACTIVE"),
  baseSalaryCents: z.number().int().min(0).max(100_000_000).nullable().optional(),
  currency: z.string().trim().min(3).max(10).default("GBP"),
  notes: z.string().trim().max(1000).optional(),
});

export const employeeUpdateSchema = employeeCreateSchema.partial();

export const attendanceCreateSchema = z.object({
  employeeId: z.string().uuid(),
  workDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  action: z.enum(["CHECK_IN", "CHECK_OUT", "LOG"]).default("LOG"),
  status: z.enum(["PRESENT", "LATE", "ABSENT", "HALF_DAY", "REMOTE"]).default("PRESENT"),
  workedMinutes: z.number().int().min(0).max(1440).optional(),
  overtimeMinutes: z.number().int().min(0).max(720).optional(),
  notes: z.string().trim().max(500).optional(),
});

export const leaveApplicationCreateSchema = z.object({
  employeeId: z.string().uuid(),
  leaveTypeId: z.string().uuid(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().max(1000).optional(),
});

export const leaveReviewSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "CANCELLED"]),
  reviewNote: z.string().trim().max(500).optional(),
});

export const payrollCreateSchema = z.object({
  employeeId: z.string().uuid(),
  periodMonth: z.string().regex(/^\d{4}-\d{2}$/),
  basicCents: z.number().int().min(0).max(100_000_000),
  allowanceCents: z.number().int().min(0).max(50_000_000).default(0),
  deductionCents: z.number().int().min(0).max(50_000_000).default(0),
  taxRatePercent: z.number().min(0).max(75).default(0),
  currency: z.string().trim().min(3).max(10).default("GBP"),
});

export const payrollUpdateSchema = z.object({
  status: z.enum(["DRAFT", "APPROVED", "PAID"]),
});

export const vacancyCreateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  location: z.string().trim().min(2).max(120).default("London / Hybrid"),
  departmentId: z.string().uuid().optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional(),
});

export const candidateCreateSchema = z.object({
  vacancyId: z.string().uuid(),
  fullName: z.string().trim().min(2).max(150),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().max(40).optional(),
  notes: z.string().trim().max(1000).optional(),
});

export const candidateUpdateSchema = z.object({
  stage: z.enum(["APPLIED", "SCREENING", "INTERVIEW", "OFFER", "HIRED", "REJECTED"]),
  notes: z.string().trim().max(1000).optional(),
});

export const reviewCreateSchema = z.object({
  employeeId: z.string().uuid(),
  cycle: z.string().trim().min(2).max(60),
  goals: z.string().trim().max(2000).optional(),
  selfAssessment: z.string().trim().max(2000).optional(),
  managerNote: z.string().trim().max(2000).optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  status: z.enum(["DRAFT", "SUBMITTED", "COMPLETED"]).default("DRAFT"),
});

export const ticketCreateSchema = z.object({
  subject: z.string().trim().min(3).max(200),
  description: z.string().trim().min(10).max(4000),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
});

export const ticketUpdateSchema = z.object({
  status: z.enum(["OPEN", "PENDING", "RESOLVED", "CLOSED"]).optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
  replyMessage: z.string().trim().min(1).max(3000).optional(),
  isInternal: z.boolean().optional(),
});
