# Global HR — Production Operations & Hardening Guide

## 1. Environment Configuration
Copy `.env.example` to your platform secret manager (never commit `.env`):
- `DATABASE_URL` — Managed PostgreSQL with SSL & connection pooling (`?sslmode=require&connection_limit=10&pgbouncer=true`)
- `AUTH_SECRET` — Strong random secret (`openssl rand -base64 48`)
- `NEXT_PUBLIC_APP_URL` — Canonical HTTPS origin (e.g. `https://globalhruk.com`)
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` — Activates distributed Redis rate limiting (`checkDistributedRateLimit`) across all 7 auth, contact, and trial endpoints
- `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL` — Transactional email delivery
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Live/test-mode Stripe Checkout & HMAC-SHA256 webhook verification
- `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, optional `S3_ENDPOINT` (Cloudflare R2) — SigV4 presigned document uploads and downloads

## 2. Managed PostgreSQL Pooling, Migrations, Backups & Restore
- **Provider Options**: Supabase (Supavisor pooler), Neon (PgBouncer pooler), AWS RDS Proxy, or Railway PostgreSQL.
- **Connection Pooling**:
  - Runtime (serverless/edge containers): pooled URL with `?sslmode=require&pgbouncer=true&connection_limit=5`
  - Migrations (CI/CD release step): direct non-pooled URL (`DIRECT_URL` or direct host) running `npm run db:migrate:deploy`
- **Automated Backups**:
  - Enable provider Point-in-Time Recovery (PITR, minimum 7–30 day retention) for production.
  - Supplement with daily encrypted logical backups:
    ```bash
    pg_dump --format=custom --no-owner "$DATABASE_URL" > "backup-$(date +%F).dump"
    ```
- **Restore & Verification Drill (run quarterly against staging)**:
  ```bash
  pg_restore --clean --if-exists --no-owner --dbname="$RESTORE_DATABASE_URL" backup-YYYY-MM-DD.dump
  psql "$RESTORE_DATABASE_URL" -c "SELECT count(*) FROM users; SELECT count(*) FROM organizations;"
  ```

## 3. Stripe Billing & Webhook Setup
- **Checkout Endpoint**: `POST /api/billing/checkout` (requires tenant `HR_MANAGER`, `ADMIN`, or `SUPER_ADMIN`; reads authoritative pricing from PostgreSQL `Plan` table).
- **Webhook Endpoint**: `POST /api/billing/webhook` (verifies `Stripe-Signature` HMAC-SHA256 with constant-time compare and 300s replay tolerance; idempotent via PostgreSQL `AuditLog` key `STRIPE_WEBHOOK_PROCESSED`).
- **Required Stripe Events**:
  - `checkout.session.completed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_failed`
- **Local Testing**:
  ```bash
  stripe listen --forward-to http://localhost:3000/api/billing/webhook
  ```
- When `STRIPE_SECRET_KEY` or `STRIPE_WEBHOOK_SECRET` are unset, both endpoints honestly return HTTP `503`.

## 4. S3 / Cloudflare R2 Secure Document Uploads & Downloads
- **Endpoint**: `POST /api/hrms/documents` (SigV4 presigned `PUT`, max 10 MB, MIME/extension allowlist) and `GET /api/hrms/documents?downloadKey=...` (SigV4 presigned `GET`, 5-minute expiry, strict tenant prefix ownership verification).
- **Object Key Isolation**: Every object is stored under `<organizationId>/<category>/<uuid>-<safeFilename>`. Cross-tenant or path-traversal keys are rejected with HTTP `403`.
- **Bucket Policy Recommendations**:
  - Keep bucket **private** (block all public access).
  - Enable default server-side encryption (SSE-S3 or KMS).
  - Configure CORS allowing `PUT` and `GET` strictly from `NEXT_PUBLIC_APP_URL`.

## 5. Isolated Playwright E2E Test Database
Never run Playwright against a production database:
1. Create a dedicated PostgreSQL test database (e.g. `global_hr_e2e`) and push schema + seed:
   ```bash
   DATABASE_URL="$E2E_DATABASE_URL" npm run db:migrate:deploy
   DATABASE_URL="$E2E_DATABASE_URL" npm run db:seed
   ```
2. Start the server pointing to `$E2E_DATABASE_URL` and run Playwright with `E2E_BASE_URL` (the contact E2E test also self-cleans its synthetic row via `DELETE /api/admin/contacts/[id]`).

## 6. Health, Readiness, Logging & Graceful Shutdown
- `GET /api/health` — Liveness probe (`SELECT 1`), returns `200` (`ok`) or `503` (`degraded`).
- `GET /api/ready` — Readiness probe verifying PostgreSQL connectivity plus env flags (`databaseUrlConfigured`, `authSecretConfigured`, `redisConfigured`, `emailProviderConfigured`, `stripeConfigured`, `storageConfigured`) without exposing secret values.
- **Structured Logging**: `src/lib/monitoring/logger.ts` emits JSON logs with automatic redaction (`password`, `token`, `secret`, `authorization`, `cookie`).
- **Graceful Shutdown**: Run Next.js directly (`exec node ...` in Dockerfile `CMD`) with `terminationGracePeriodSeconds: 30` so in-flight requests drain cleanly on `SIGTERM`.
