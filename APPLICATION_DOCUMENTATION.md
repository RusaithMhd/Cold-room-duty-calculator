# 📋 ColdCo UK Landed Cost Estimator — Comprehensive Application Report & Documentation

**Document Version:** 2.0  
**Application Name:** ColdCo UK Landed Cost & HMRC Duty Calculator Engine  
**Tech Stack:** Next.js 16 (App Router), TypeScript, Zustand v5 (Persisted), Tailwind CSS, Prisma ORM, Odoo 18 ERP API, React-PDF  

---

## 📑 Table of Contents
1. [Executive Summary & Purpose](#1-executive-summary--purpose)
2. [Key Application Functions](#2-key-application-functions)
3. [User Journey & 7-Step Configurator Workflow](#3-user-journey--7-step-configurator-workflow)
4. [Mathematical Calculation Engine & HMRC Formulas](#4-mathematical-calculation-engine--hmrc-formulas)
5. [Data Architecture & Database Models](#5-data-architecture--database-models)
6. [Odoo 18 SaaS ERP Integration & Asynchronous Queue](#6-odoo-18-saas-erp-integration--asynchronous-queue)
7. [Admin Console & Catalog Management](#7-admin-console--catalog-management)
8. [Sequential Ordered Reference ID Generator](#8-sequential-ordered-reference-id-generator)
9. [Session Persistence & Hydration Architecture](#9-session-persistence--hydration-architecture)
10. [Enterprise Deployment & Traffic Surge Strategy](#10-enterprise-deployment--traffic-surge-strategy)
11. [Complete Code Directory & File Structure Map](#11-complete-code-directory--file-structure-map)

---

## 1. Executive Summary & Purpose

The **ColdCo UK Landed Cost & Duty Calculator Engine** is an enterprise-grade commercial web platform designed for refrigeration engineers, procurement directors, sales agents, and commercial buyers importing cold rooms, freezer rooms, and refrigeration equipment into the United Kingdom.

### Core Objectives:
- **Instant Landed Cost Transparency**: Accurately calculates true landed costs including product FOB price, ocean/air freight, marine insurance, UK port entry charges, clearance fees, UK HMRC import duty, and UK 20% VAT.
- **Thermodynamic Room Sizing**: Automatically estimates target room volume ($m^3$), insulated panel surface area requirements, and required cooling capacity ($kW$) based on custom dimensions and temperature constraints (medium temp chillers vs. deep freezers).
- **Odoo 18 CRM/ERP Automation**: Synchronizes calculation estimates directly into Odoo 18 as qualified CRM Leads, Customer Contacts, and draft Sales Quotations.
- **Enterprise ID Tracking**: Generates sequential, audit-ready reference numbers (e.g. `CAL-2026-0001`, `CAL-2026-0002`, `CAL-2026-0008`).

---

## 2. Key Application Functions

```mermaid
graph TD
    User([🌐 Buyer / Sales Agent]) --> Configurator[🧮 7-Step Landed Cost Configurator]
    Configurator --> CalculationEngine[📐 Thermodynamics & HMRC Duty Engine]
    CalculationEngine --> StatePersistence[💾 Persisted Zustand State & LocalStorage]
    StatePersistence --> Analytics[📊 Interactive Breakdown Dashboard]
    Analytics --> PDFService[📄 PDF Spec Sheet Generator]
    Analytics --> OdooSync[🏬 Odoo 18 CRM Lead & Quote Sync]
    Analytics --> AdminConsole[🛡️ Mobile Responsive Admin Console]
```

### 1. Multi-Step Interactive Configurator
Guides users seamlessly through product selection, room dimensions, origin country, Incoterms, freight parameters, currency conversion, and HMRC tariff validation.

### 2. Live HMRC Duty & VAT Estimator
Dynamically applies UK Trade Preference Agreements (e.g. 0% preferential tariffs for EU origins like Italy and Germany versus standard MFN duty rates for non-agreement origins like China or USA).

### 3. Automatic Thermodynamic Sizing
Converts physical room dimensions into:
- **Room Volume ($m^3$)**: $Length \times Width \times Height$
- **Panel Surface Area ($m^2$)**: $2 \times (L \times W + L \times H + W \times H)$
- **Cooling Capacity ($kW$)**: Thermodynamic heat load calculation based on operating temperature ($2^\circ\text{C}$ chillers vs $-20^\circ\text{C}$ freezers).

### 4. Direct Odoo 18 ERP Synchronisation
Sends qualified leads and detailed landed cost quotes directly into Odoo CRM (`crm.lead`, `sale.order`, `res.partner`).

### 5. Automated PDF Spec Sheet Generation
Generates downloadable, branded PDF reports containing itemized landed cost tables, thermodynamic specs, saving recommendations, and official quote references.

### 6. Role-Based Access & Admin Console
Supports **Admin** and **Sales Agent** roles with capabilities to edit product catalogs, update duty rates, adjust exchange rates, view live audit logs, and sync Odoo data.

---

## 3. User Journey & 7-Step Configurator Workflow

| Step | Section Name | Description & User Inputs |
| :---: | :--- | :--- |
| **Step 1** | **Product Selection** | Select from ColdCo catalog items (Cold Rooms, Freezer Rooms, Panels, Refrigeration Doors, Condensing Units, Evaporators). |
| **Step 2** | **Room Specification** | Input length, width, and height ($m$), panel thickness ($80\text{mm}$, $100\text{mm}$, $150\text{mm}$), door type, and operating temperature ($^\circ\text{C}$). |
| **Step 3** | **Source Country** | Select manufacturing origin (e.g. UK 🇬🇧, Italy 🇮🇹, Germany 🇩🇪, China 🇨🇳, USA 🇺🇸). System auto-applies GSP / bilateral trade agreement rates. |
| **Step 4** | **Incoterms & Shipping** | Choose Incoterm (`EXW`, `FOB`, `CIF`, `DAP`, `DDP`) and shipping mode (`Sea`, `Air`, `Road`). System estimates freight, insurance, port charges, and clearance fees. |
| **Step 5** | **Product Valuation** | Enter invoice value and select currency (`GBP`, `EUR`, `USD`, `CNY`). Auto-converts to GBP using real-time exchange rates. |
| **Step 6** | **HMRC Tariff Code** | Displays designated HS Commodity Code (e.g. `8418.69.00`), environmental regulations (F-Gas compliance), and required import documentation. |
| **Step 7** | **Analytics & Quote Output** | Full landed cost breakdown chart, AI cost-saving recommendations, PDF export, and Odoo CRM quotation request. |

---

## 4. Mathematical Calculation Engine & HMRC Formulas

The application calculation engine in [store.ts](file:///c:/Users/Infinity%20Allianze/Desktop/Cold-room-duty-calculator/src/lib/store.ts) executes standard UK HMRC customs valuation and thermodynamic calculations:

### 1. Thermodynamic Formulas:
$$\text{Room Volume } (m^3) = \text{Length} \times \text{Width} \times \text{Height}$$

$$\text{Panel Quantity Estimate } (m^2) = 2 \times (\text{Length} \times \text{Width} + \text{Length} \times \text{Height} + \text{Width} \times \text{Height}) \times 0.8$$

$$\text{Cooling Capacity } (kW) = \begin{cases} \text{Volume} \times 0.0625, & \text{if } \text{Temp} \ge 0^\circ\text{C (Chiller)} \\ \text{Volume} \times 0.0950, & \text{if } \text{Temp} < 0^\circ\text{C (Freezer)} \end{cases}$$

### 2. HMRC Customs Landed Cost Formulas:
$$\text{Customs Value (GBP)} = \begin{cases} \text{Price} + \text{Freight} + \text{Insurance}, & \text{if Incoterm } \in \{\text{EXW}, \text{FOB}\} \\ \text{Price}, & \text{if Incoterm } \in \{\text{CIF}, \text{DAP}, \text{DDP}\} \end{cases}$$

$$\text{Import Duty (GBP)} = \text{Customs Value} \times \left( \frac{\text{Duty Rate (\%)}}{100} \right)$$

$$\text{Import VAT (GBP)} = (\text{Customs Value} + \text{Import Duty} + \text{Port Charges}) \times \left( \frac{\text{VAT Rate (\%) = 20}}{100} \right)$$

$$\text{Total Landed Cost (GBP)} = \text{Price} + \text{Freight} + \text{Insurance} + \text{Port Charges} + \text{Clearance} + \text{Other Charges} + \text{Duty} + \text{VAT}$$

---

## 5. Data Architecture & Database Models

The system operates a dual-layer database model:
- **Production Layer**: PostgreSQL hosted on Supabase / Neon via Prisma ORM.
- **Local Fallback Engine**: Thread-safe persistent JSON database stored at `prisma/dev.json`.

```mermaid
erDiagram
    USER ||--o{ CALCULATION : creates
    CUSTOMER ||--o{ QUOTE : requests
    QUOTE ||--|{ QUOTE_ITEM : contains
    CALCULATION ||--o{ AUDIT_LOG : logs
    SYNC_LOG ||--o{ QUEUE_JOB : records

    USER {
        string id PK
        string email UK
        string password
        string name
        string role "admin | sales | user"
        datetime createdAt
    }

    CALCULATION {
        string id PK
        string reference UK "e.g. CAL-2026-0008"
        string status
        int version
        float productValue
        float dutyCost
        float vatCost
        float totalLandedCost
        int odooLeadId
        int odooQuotationId
    }

    PRODUCT {
        string id PK
        int odooId UK
        string name
        string sku UK
        float price
        string hsCode
    }
```

---

## 6. Odoo 18 SaaS ERP Integration & Asynchronous Queue

The integration service in [odoo.ts](file:///c:/Users/Infinity%20Allianze/Desktop/Cold-room-duty-calculator/src/lib/odoo.ts) connects seamlessly with Odoo 18:

1. **Partner Synchronization**: Looks up existing customers by email or creates a new `res.partner` profile in Odoo.
2. **CRM Lead Pipeline**: Pushes landed cost details, room volume, temperature, and calculated totals into Odoo CRM (`crm.lead`).
3. **Quotation Generation**: Creates a official sales quote in Odoo (`sale.order`) containing line items mapped to Odoo catalog product SKUs.
4. **Asynchronous Background Queue (`src/lib/queue.ts`)**: If Odoo is temporarily offline or unreachable, request payloads are automatically buffered into `QueueJob` and safely retried when connection recovers.

---

## 7. Admin Console & Catalog Management

Accessible at `/admin`, the console features:
- **Activity & System Status**: Live server uptime, Odoo sync status indicator, and operational stats.
- **Calculation Database**: Filterable, searchable table of all landed cost calculations with version history.
- **Catalog Management**: Add, edit, or delete catalog products, SKUs, HS codes, and standard pricing.
- **Duty & Country Rates Editor**: Update default duty rates, VAT percentages, and trade preference rules by country.
- **Currency Exchange Editor**: Update GBP, EUR, USD, and CNY exchange conversion rates.
- **Audit & Sync Logs**: Complete chronological history of system operations, Odoo API syncs, and administrative changes.

---

## 8. Sequential Ordered Reference ID Generator

Calculation reference IDs are generated via [db.ts](file:///c:/Users/Infinity%20Allianze%2FDesktop%2FCold-room-duty-calculator%2Fsrc%2Flib%2Fdb.ts#L190-L231) using an ascending sequential algorithm:

- **Format**: `CAL-{YEAR}-{SEQUENCE_NUMBER}` (e.g., `CAL-2026-0001`, `CAL-2026-0002`, `CAL-2026-0008`...)
- **Mechanism**: Inspects existing database records, identifies the highest numerical sequence, increments by 1, and zero-pads to 4 digits.

---

## 9. Session Persistence & Hydration Architecture

To eliminate premature logouts on browser refresh:
- **Zustand Persistence**: State is serialized into browser `localStorage` under key `cold-room-calculator-storage`.
- **Hydration Guard**: Protected pages (`/calculator`, `/dashboard`, `/admin`) wait until `isHydrated === true` before evaluating authentication states, ensuring smooth page reloads.

---

## 10. Enterprise Deployment & Traffic Surge Strategy

Detailed deployment instructions are documented in [DEPLOYMENT.md](file:///c:/Users/Infinity%20Allianze/Desktop/Cold-room-duty-calculator/DEPLOYMENT.md):

- **Vercel Hobby**: Zero-config Next.js 16 serverless edge hosting.
- **Cloudflare Free CDN & WAF**: 300+ edge locations, Brotli compression, and rate limiting (100 req/min/IP) for surge protection.
- **Supabase / Neon DB**: PostgreSQL with PgBouncer connection pooling.
- **Upstash Redis**: Edge API rate limiting.

---

## 11. Complete Code Directory & File Structure Map

```
Cold-room-duty-calculator/
├── .env.local                     # Local environment variables & DB connection
├── .gitignore                     # Git exclusion definitions
├── DEPLOYMENT.md                  # Step-by-step enterprise deployment guide
├── APPLICATION_DOCUMENTATION.md   # Official comprehensive application report
├── next.config.ts                 # Next.js compiler & asset optimization settings
├── package.json                   # Dependencies & postinstall build scripts
├── prisma/
│   ├── dev.json                   # Local JSON database storage
│   └── schema.prisma              # PostgreSQL Prisma ORM schema
├── public/                        # Static public images & assets
└── src/
    ├── app/
    │   ├── admin/page.tsx         # Admin Console dashboard & catalog editor
    │   ├── calculator/page.tsx    # 7-Step landed cost wizard
    │   ├── dashboard/page.tsx     # Cost analytics & PDF export page
    │   ├── login/page.tsx         # Auth login portal
    │   ├── page.tsx               # Main marketing landing page
    │   └── api/                   # REST API routes (calculation, odoo, duty, sync)
    ├── components/
    │   ├── layout/                # Navbar & Footer UI components
    │   └── ui/                    # ToastContainer, ConfirmDialog, Cards, Buttons
    ├── lib/
    │   ├── db.ts                  # Database client & reference ID generator
    │   ├── odoo.ts                # Odoo 18 SaaS ERP API integration layer
    │   ├── queue.ts               # Async offline job processor
    │   └── store.ts               # Zustand state & calculation formulas
    └── services/
        └── odoo/pdf.service.tsx   # React-PDF specification sheet generator
```

---
*Report compiled for ColdCo UK Leadership & Engineering Team.*
