# Global HR — API Reference

All endpoints accept and return JSON (`Content-Type: application/json`) unless noted otherwise.  
Authenticated routes use HttpOnly SameSite=Lax JWT session cookies (`ghr_session`).

## Health & Monitoring

### `GET /api/health`
Verifies live PostgreSQL connectivity (`SELECT 1`).
- **Response `200`**: `{ status: "ok", database: "connected", latencyMs, timestamp }`
- **Response `503`**: `{ status: "degraded", database: "disconnected", timestamp }`

## Public Marketing & Lead Endpoints

### `GET /api/plans`
Lists active subscription plans ordered by `sortOrder`.
- **Response `200`**: `{ plans: Plan[] }`

### `POST /api/trials`
Creates a real 14-day free trial workspace inside a PostgreSQL transaction (`Organization`, `User`, `OrganizationMember`, `Trial`, `Subscription`, `Registration`, `EmailVerificationToken`, `AuditLog`).
- **Rate Limit**: 10 requests / 15 min per IP
- **Body**: `{ name, email, companyName, sourceForm?: "hero" | "cta_section" | "footer" | "register_page", website?: "" }` (honeypot must stay empty)
- **Responses**: `201` created · `400` validation error · `409` duplicate email · `429` rate limited

### `POST /api/contact`
Validates and persists a contact enquiry to `ContactMessage`, logs audit trail, and triggers admin notification email (or structured stdout log when `RESEND_API_KEY` is unset).
- **Rate Limit**: 8 requests / 15 min per IP
- **Body**: `{ fullName, email, phone?, companyWebsite?, company?, subject, message, website?: "" }` (honeypot must stay empty)
- **Responses**: `201` created · `400` validation error · `429` rate limited

## Authentication Endpoints

| Method | Endpoint | Auth | Rate Limit | Description |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | 10 / 15 min | Registers `STANDARD`, `VENDOR`, `SUPPORT`, or `PARTNER` account and issues session cookie |
| `POST` | `/api/auth/login` | Public | 15 / 15 min | Verifies bcrypt password hash, updates `lastLoginAt`, issues session cookie |
| `POST` | `/api/auth/logout` | Optional | — | Writes logout audit log and clears session cookie |
| `GET` | `/api/auth/me` | Required | — | Returns current authenticated user profile, role, and org memberships (`401` if guest) |
| `POST` | `/api/auth/forgot-password` | Public | 8 / 15 min | Creates 1-hour SHA-256 hashed reset token (generic response prevents email enumeration) |
| `POST` | `/api/auth/reset-password` | Public | 10 / 15 min | Validates token, updates password atomically, invalidates sibling unused tokens |
| `POST` | `/api/auth/verify-email` | Public | 15 / 15 min | Validates verification token and activates `PENDING_VERIFICATION` account |

## Admin Endpoints (RBAC Protected)

All `/api/admin/**` routes require a valid session cookie and server-verified role/permission (`401` unauthenticated, `403` forbidden, `400` invalid UUID or payload, `404` record not found).

| Method | Endpoint | Required Permission | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/overview` | `ADMIN` / `SUPER_ADMIN` | Dashboard counts + recent 10 registrations & contacts |
| `GET` | `/api/admin/audit-logs?page=1&limit=50&action=` | `audit.read` | Paginated, filterable audit logs with actor details |
| `PATCH` | `/api/admin/users/:id` | `users.write` | Updates user profile, status, or role (`SUPER_ADMIN` required to grant `SUPER_ADMIN`) |
| `PATCH` | `/api/admin/trials/:id` | `trials.write` | Updates trial status, notes, or extends `expiresAt` (`extendDays`) |
| `PATCH` | `/api/admin/contacts/:id` | `contacts.write` | Updates contact enquiry status (`NEW`, `IN_PROGRESS`, `RESOLVED`, `ARCHIVED`) & note |
| `PATCH` | `/api/admin/plans/:id` | `plans.write` | Updates plan metadata, pricing, trial duration, or active flag |
| `PATCH` | `/api/admin/applications/:type/:id` | `vendors.write` / `support.write` / `partners.write` | Approves, activates, suspends, or rejects vendor/support/partner application |

## Standard Error Format

```json
{
  "error": "Human-readable error description",
  "fieldErrors": { "email": ["Please enter a valid email address."] }
}
```
