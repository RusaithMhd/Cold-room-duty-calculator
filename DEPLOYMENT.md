# 🚀 ColdCo UK Landed Cost Calculator — Enterprise Deployment & Crowd Management Guide

A comprehensive, production-ready, **100% Free Tier** deployment and traffic optimization guide for the ColdCo UK Landed Cost & Duty Calculator application built on Next.js 16 App Router.

---

## 📑 Table of Contents
1. [Architecture & Infrastructure Overview](#-architecture--infrastructure-overview)
2. [Prerequisites](#-prerequisites)
3. [Step 1: Production Database Setup (Supabase / Neon)](#-step-1-production-database-setup-supabase--neon)
4. [Step 2: Repository Setup & Git Push](#-step-2-repository-setup--git-push)
5. [Step 3: Deploy Web App on Vercel](#-step-3-deploy-web-app-on-vercel)
6. [Step 4: Crowd Control, Speed & WAF Security (Cloudflare)](#-step-4-crowd-control-speed--waf-security-cloudflare)
7. [Step 5: API Rate Limiting & Queue Protection (Upstash Redis)](#-step-5-api-rate-limiting--queue-protection-upstash-redis)
8. [Environment Variables Reference](#-environment-variables-reference)
9. [Performance & Crowd Surge Verification](#-performance--crowd-surge-verification)
10. [Troubleshooting & Maintenance](#-troubleshooting--maintenance)

---

## 🏗️ Architecture & Infrastructure Overview

```
                                    +-----------------------------------------+
                                    |        🌐 Visitors / Crowd Traffic      |
                                    +-----------------------------------------+
                                                         |
                                                         v
                                    +-----------------------------------------+
                                    |    🛡️ Cloudflare Free Global Edge CDN   |
                                    | (300+ Edge Caches, WAF, Brotli, Minify) |
                                    +-----------------------------------------+
                                                         |
                                                         v
                                    +-----------------------------------------+
                                    |     ⚡ Vercel Edge Serverless Engine     |
                                    |      (Next.js 16 App Router Stack)      |
                                    +-----------------------------------------+
                                       /                 |                 \
                                      /                  |                  \
                                     v                   v                   v
                     +--------------------+    +-------------------+   +--------------------+
                     | 🐘 Supabase / Neon |    | 🔴 Upstash Redis  |   | 🏬 Odoo SaaS v19   |
                     |  Serverless DB +   |    | (API Rate Limit & |   |  (ERP & CRM Lead   |
                     | PgBouncer Pooling  |    | Offline Job Queue)|   |   Quotation Sync)  |
                     +--------------------+    +-------------------+   +--------------------+
```

### Free Tier Provider Matrix

| Infrastructure Layer | Recommended Free Provider | Free Tier Limits | Key Enterprise Function |
| :--- | :--- | :--- | :--- |
| **Web Hosting & Compute** | [Vercel](https://vercel.com) (Hobby) | 100GB Bandwidth / Mo, Unlimited Deploys | Zero-config Next.js Edge optimization, instant SSL |
| **Traffic Control & CDN** | [Cloudflare](https://cloudflare.com) (Free) | Unlimited Traffic, 300+ Locations | Brotli compression, WAF Rate Limiting, DDoS Shield |
| **Database & Pooling** | [Supabase](https://supabase.com) / [Neon](https://neon.tech) | 500MB Storage, 50k Active Users | PgBouncer connection pooling to handle concurrency |
| **Edge Cache & Queues** | [Upstash Redis](https://upstash.com) | 10,000 requests / day | API Protection against bot spikes & brute force |

---

## 📋 Prerequisites

Before proceeding with deployment, ensure you have:
- [Node.js](https://nodejs.org/) v18+ or v20+ installed locally.
- A free [GitHub Account](https://github.com).
- A free [Vercel Account](https://vercel.com).
- A free [Cloudflare Account](https://cloudflare.com).
- A free [Supabase Account](https://supabase.com).

---

## 🐘 Step 1: Production Database Setup (Supabase / Neon)

1. Log into [Supabase Console](https://database.new).
2. Click **New Project** and enter:
   - **Name**: `coldco-landed-cost-db`
   - **Database Password**: *(Generate a secure password and save it)*
   - **Region**: Select `London (eu-west-2)` or nearest region to your primary user base.
3. Once the database finishes provisioning (approx. 1-2 mins):
   - Navigate to **Project Settings → Database → Connection String → Transaction Pooler**.
   - Copy the Connection String. It will look like:
     ```env
     postgresql://postgres.xxx:[YOUR-PASSWORD]@aws-0-eu-west-2.pooler.supabase.com:6543/postgres?pgbouncer=true
     ```
4. Push your Prisma database schema to Supabase from your terminal:
   ```bash
   npx prisma db push
   ```

---

## 📦 Step 2: Repository Setup & Git Push

1. Open your terminal in the workspace root (`Cold-room-duty-calculator`):
   ```bash
   git init
   git add .
   git commit -m "feat: complete landed cost calculator with state persistence and modern UI"
   ```
2. Create a new repository on GitHub named `cold-room-duty-calculator`.
3. Link and push your project to GitHub:
   ```bash
   git branch -M main
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/cold-room-duty-calculator.git
   git push -u origin main
   ```

---

## ⚡ Step 3: Deploy Web App on Vercel

1. Navigate to [Vercel Import Dashboard](https://vercel.com/new).
2. Select your `cold-room-duty-calculator` GitHub repository and click **Import**.
3. Under **Environment Variables**, configure the production credentials:

```env
DATABASE_URL=postgresql://postgres.xxx:[PASSWORD]@aws-0-eu-west-2.pooler.supabase.com:6543/postgres?pgbouncer=true
NEXT_PUBLIC_APP_URL=https://your-app-name.vercel.app
ODOO_URL=https://your-company.odoo.com
ODOO_DB=your_database_name
ODOO_USERNAME=your_api_username
ODOO_PASSWORD=your_api_password_or_key
```

4. Click **Deploy**. Vercel will trigger Turbopack compilation and generate your live deployment link (e.g. `https://cold-room-duty-calculator.vercel.app`).

---

## 🛡️ Step 4: Crowd Control, Speed & WAF Security (Cloudflare)

To protect your server during sudden traffic surges ("crowd spikes") and ensure lightning-fast global performance:

### A. Point Domain to Cloudflare Edge
1. Add your custom domain (e.g. `calculator.coldco.com`) to Cloudflare Free Plan.
2. Update your domain registrar’s Name Servers to Cloudflare’s assigned nameservers.
3. In Cloudflare **DNS Settings**:
   - Add a `CNAME` record pointing `@` (or `calculator`) to `cname.vercel-dns.com`.
   - Ensure the Proxy status toggle is **Proxy (Orange Cloud)** ON.

### B. Configure Speed Optimization
1. Go to **Speed → Optimization → Content Optimization**:
   - Turn ON **Brotli Compression**.
   - Check **Auto-Minify** for HTML, CSS, and JS.
2. Go to **Caching → Tiered Cache**:
   - Enable **Smart Tiered Caching** (reduces origin requests by up to 85%).

### C. Configure Rate Limiting & Crowd Surge WAF
1. Go to **Security → WAF → Rate Limiting Rules**.
2. Click **Create Rule**:
   - **Rule Name**: `API Surge & Bot Protection`
   - **Field**: `URI Path`
   - **Operator**: `starts with`
   - **Value**: `/api/`
   - **Rate Limit Threshold**: `100 requests per 1 minute per IP`
   - **Action**: `Block` or `Managed Challenge`
3. Click **Deploy Rule**.

---

## 🔴 Step 5: API Rate Limiting & Queue Protection (Upstash Redis)

To protect API endpoints (`/api/calculation`, `/api/odoo/create-lead`, `/api/odoo/create-quotation`) from being flooded:

1. Create a free account at [upstash.com](https://upstash.com) and click **Create Database**.
2. Copy the REST URL and Token.
3. Add them to your Vercel Environment Variables:
   ```env
   UPSTASH_REDIS_REST_URL=https://your-redis-name.upstash.io
   UPSTASH_REDIS_REST_TOKEN=your_upstash_token
   ```
4. Upstash automatically throttles malicious requests while allowing legitimate buyers to generate estimates smoothly.

---

## ⚙️ Environment Variables Reference

| Variable Name | Description | Example / Location |
| :--- | :--- | :--- |
| `DATABASE_URL` | Supabase / Neon Transaction Pooler Postgres URL | `postgresql://...:6543/postgres?pgbouncer=true` |
| `NEXT_PUBLIC_APP_URL` | Base public URL of application | `https://calculator.coldco.com` |
| `ODOO_URL` | Odoo ERP instance domain | `https://coldco.odoo.com` |
| `ODOO_DB` | Odoo database name | `coldco_main` |
| `ODOO_USERNAME` | Odoo API user email | `api@coldco.com` |
| `ODOO_PASSWORD` | Odoo API key or password | `xxxxxxxxxxxxxxxx` |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis endpoint | `https://...upstash.io` |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST Token | `AX...=` |

---

## 🧪 Performance & Crowd Surge Verification

After deploying, run the following verification checks:

1. **Lighthouse Performance Test**:
   - Open your deployed domain in Chrome DevTools → Lighthouse.
   - Target Scores: Performance > 95, Accessibility > 98, Best Practices > 100, SEO > 100.
2. **Session Refresh Verification**:
   - Log into `/login` as admin or sales agent.
   - Refresh the page (F5). Confirm state is preserved without logging out.
3. **Reference Format Test**:
   - Generate a new calculation estimate.
   - Verify the generated ID is in sequential format (e.g., `CAL-2026-0008`).
4. **Mobile Responsiveness Verification**:
   - Test on 375px mobile view (iPhone SE/Android). Confirm buttons, tabs, and toast alerts do not clip or overflow.

---

## 🛠️ Troubleshooting & Maintenance

- **Database Connection Timeouts under High Traffic**: Ensure `?pgbouncer=true` is appended to `DATABASE_URL` so PgBouncer manages pooled connections.
- **Odoo Offline / API Downtime**: The built-in sync queue (`src/lib/queue.ts`) automatically intercepts failed requests and retries them when connection is restored.
- **Clearing Cache**: Clear Vercel Data Cache via Vercel Dashboard → Settings → Data Cache → Clear Cache.

---
*Documentation maintained by ColdCo Engineering Team.*
