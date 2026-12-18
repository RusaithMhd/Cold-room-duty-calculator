# ColdCo Landed Cost & Duty Calculator

A business calculation application for estimating landed cost and duty, with a modern web interface and ERP integration architecture.

> The established repository name is `Cold-room-duty-calculator`; the deployment guide uses the product name “ColdCo UK Landed Cost & Duty Calculator.” Confirm the final public product name before promotional use.

## Technology

| Layer | Stack |
| --- | --- |
| Application | Next.js 16, React 19, TypeScript |
| UI and forms | Tailwind CSS 4, React Hook Form, Zod |
| Data | Prisma, PostgreSQL |
| Authentication | NextAuth |
| Integrations | Redis, Odoo service layer |
| Reporting | Recharts, React PDF |

The project separates UI routes and components from calculation/business logic and integration services. Deployment infrastructure is documented in [DEPLOYMENT.md](DEPLOYMENT.md), including optional hosting, managed PostgreSQL and integration configuration.

## Local development

Use a supported Node.js release meeting Next.js 16 and Prisma 7 requirements (do not use Node 18). Use an isolated database for development and testing. Review the Prisma schema and configuration before initializing a new database.

```bash
npm ci
npm run dev
```

Configure `DATABASE_URL` and other environment values described in [DEPLOYMENT.md](DEPLOYMENT.md). Set private database and Odoo credentials on the server only. Do not commit actual environment files or customer/business data.

For a disposable development database only, review `npm run db:push` and the seed script before using them; do not apply a schema push to existing production data without a reviewed migration and backup.

| Script | Purpose |
| --- | --- |
| `npm run lint` | ESLint |
| `npm run build` | Generate Prisma client and build Next.js |
| `npm run start` | Serve the production build |

## Deployment and validation

The deployment runbook contains proposed infrastructure and deployment steps. It is not evidence that the application is currently deployed or that all performance promises have been verified.

- [ ] Validate formula assumptions, units, rounding and representative scenarios with a qualified business owner.
- [ ] Verify auth, access control and Odoo/Redis integration using test services.
- [ ] Confirm report generation, error states and small-screen form usage.
- [ ] Review tracked `dev.db` and scratch artifacts to ensure only intentionally shareable data is retained.
- [ ] Verify a clean production build, update the deployment runbook's runtime requirements, and add a current demo URL.

> Development status: repository structure and scripts are documented here. A clean build, full workflow test, accessibility audit and production deployment verification are still required.
