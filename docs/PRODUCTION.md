# Global HR — Production Operations & Hardening Guide

## 1. Environment Configuration
Copy `.env.example` to your platform secret manager (never commit `.env`):
- `DATABASE_URL` — Managed PostgreSQL with SSL & connection pooling (`?sslmode=require&connection_limit=10&pgbouncer=true`)
- `AUTH_SECRET` — Strong random secret (`openssl rand -base64 48`)
- `NEXT_PUBLIC_APP_URL` — Canonical HTTPS origin (e.g. `https://globalhruk.com`)
- `UPSTASH_REDIS_REST_URL` & `UPSTASH_REDIS_REST_TOKEN` — Activates distributed Redis rate limiting (`checkDistributedRateLimit`) for multi-instance deployments
- `RESEND_API_KEY`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL` — Transactional email delivery
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` — Live/test-mode billing checkout & webhook verification
- `S3_BUCKET`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` — S3-compatible document uploads

## 2. Database Pooling, Migrations, Backup & Restore
- **Migrations**: Run `npm run db:migrate:deploy` during release steps.
- **Connection Pooling**: Use PgBouncer / Supabase Supavisor / Neon Pooler for serverless deployments (`connection_limit=1&pgbouncer=true`).
- **Backup (daily cron)**:
  ```bash
  pg_dump --format=custom --no-owner "$DATABASE_URL" > "backup-$(date +%F).dump"
  ```
- **Restore & Verify**:
  ```bash
  pg_restore --clean --if-exists --no-owner --dbname="$RESTORE_DATABASE_URL" backup-YYYY-MM-DD.dump
  psql "$RESTORE_DATABASE_URL" -c "SELECT count(*) FROM users;"
  ```

## 3. Health, Readiness & Monitoring
- `GET /api/health` — Liveness probe (`SELECT 1`), returns `200` (`ok`) or `503` (`degraded`).
- `GET /api/ready` — Readiness probe verifying PostgreSQL connectivity plus env configuration flags (`databaseUrlConfigured`, `authSecretConfigured`, `redisConfigured`, `emailProviderConfigured`, `stripeConfigured`, `storageConfigured`) without exposing secret values.
- **Structured Logging**: Use `logger` from `src/lib/monitoring/logger.ts` — automatically emits JSON logs with sensitive field redaction (`password`, `token`, `secret`, `authorization`, `cookie`).

## 4. Graceful Shutdown
On containerized Node deployments (`next start` behind Docker/Kubernetes):
- Forward `SIGTERM` to Node (use `exec node ...` in Dockerfile `CMD` rather than `npm start` wrapper).
- Configure `terminationGracePeriodSeconds: 30` so in-flight HTTP requests and Prisma connections close cleanly.
- Readiness probe stops routing new traffic on shutdown while liveness probe completes drain.

## 5. Separate Branch Dependency Upgrades
- **Zod v4 (`zod@3.25.x` → `4.x`)**: Major breaking release (`error.flatten` / schema API changes). Run on a dedicated branch and execute full `typecheck`, `test`, `build`, and E2E suite before merging.
- **Prisma CLI (`@prisma/config`)**: Review Prisma 6→7 changelog on a dedicated branch if upgrading past minor patches.
