# ColdCo UK Landed Cost Estimator - Technical Project Report

This report outlines the architecture, mathematical calculation engine, database models, Odoo ERP synchronization, and interface flow of the **ColdCo UK Landed Cost Estimator** application.

---

## 1. Architectural System Overview

The system is designed as a modular, three-tier application built on Next.js 15 (App Router) with full type-safety using TypeScript. 

```mermaid
graph TD
    User([End User / Operator]) -->|Configures Specs| UI[React Next.js Frontend]
    UI -->|Zustand Store| FEState[Client State Management]
    FEState -->|POST /api/calculator| API[Next.js Route Handlers]
    API -->|Read / Write| DB[(Local Persistent JSON Engine)]
    FEState -->|POST /api/quotes| OdooAPI[Odoo Integration Service]
    OdooAPI -->|XML-RPC / CRM Lead| ERP[Odoo ERP Cloud]
```

---

## 2. Core Functional Flow

The user progresses through a 6-step configurator to generate a premium landed cost analysis:

1. **Step 1: Product Selection**
   - User chooses from standard ColdCo catalog packages (e.g., standard cold rooms, freezer rooms, or specific components like panels, sliding doors, condensing units, or evaporators).
   - This sets the base pricing in GBP and determines the default HMRC Commodity HS Code.
2. **Step 2: Room Specification**
   - Inputs for Room length, width, and height.
   - Calculates target room volume ($m^3$), estimated panel quantity (based on surface area metrics), and required cooling capacity ($kW$) based on temperature constraints (medium temp chillers vs. deep freezers).
3. **Step 3: Source Country & Trade Agreements**
   - Selects the manufacturing source country.
   - Dynamically loads UK tariff rules (whether GSP/Trade agreements exist) and assigns default duty and VAT baselines.
4. **Step 4: Incoterms & Shipping Parameters**
   - Choice of EXW, FOB, CIF, DAP, or DDP.
   - Selected transport modes (Sea, Air, Road, Rail) calculate freight, transit insurance, clearance, and local UK port entry charges.
5. **Step 5: Product Valuation**
   - Captures currency exchange rates (GBP, EUR, USD, CNY) and converts values to British Pounds (GBP).
6. **Step 6: HMRC Tariff Code Validation**
   - Displays designated HMRC Commodity Code, environmental restrictions (e.g., UK F-Gas certifications), and required customs clearance documentation.
7. **Step 7: Analytics Dashboard**
   - Visualizes cost breakdowns, displays savings tips, and synchronizes quote requests back to Odoo CRM.

---

## 3. Mathematical Cost Calculations

The calculation engine in `src/lib/store.ts` applies standard UK HMRC customs valuation formulas:

$$\text{Customs Value (GBP)} = \text{Product Price (GBP)} + \text{Freight} + \text{Insurance}$$
*(Note: Freight and Insurance are only added to the customs value when using EXW or FOB terms. In CIF/DAP terms, they are assumed to be included in the product's invoice price).*

$$\text{Import Duty (GBP)} = \text{Customs Value} \times \text{Duty Rate (\%)} $$

$$\text{Import VAT (GBP)} = (\text{Customs Value} + \text{Import Duty} + \text{Port Charges}) \times \text{VAT Rate (\%)}$$
*(Standard UK VAT rate is 20%)*

$$\text{Total Landed Cost (GBP)} = \text{Product Price (GBP)} + \text{Freight} + \text{Insurance} + \text{Import Duty} + \text{Import VAT} + \text{Charges}$$

---

## 4. Odoo ERP CRM Sync

The integration layer ([odoo.ts](file:///c:/Users/Infinity/Allianze/Desktop/Cold-room-duty-calculator/src/lib/odoo.ts)) executes the following sequence:
- **Res Partner**: Looks up or creates a customer profile by email.
- **CRM Lead**: Logs the room volume details, target temperature, and calculations under a new CRM lead.
- **Sale Order**: Generates a draft quotation containing line item references to catalog products.
- **Audit Logging**: Saves status changes, API transactions, and sync successes directly to the local logs page in the Admin Console.

---

## 5. Directory & File Reference

- [/src/lib/db.ts](file:///c:/Users/Infinity/Allianze/Desktop/Cold-room-duty-calculator/src/lib/db.ts) — Database persistence client (saves to `prisma/dev.json`).
- [/src/lib/store.ts](file:///c:/Users/Infinity/Allianze/Desktop/Cold-room-duty-calculator/src/lib/store.ts) — Zustand state container and calculation algorithms.
- [/src/lib/odoo.ts](file:///c:/Users/Infinity/Allianze/Desktop/Cold-room-duty-calculator/src/lib/odoo.ts) — XML-RPC/REST ERP interface layer.
- [/src/app/page.tsx](file:///c:/Users/Infinity/Allianze/Desktop/Cold-room-duty-calculator/src/app/page.tsx) — Main landing page.
- [/src/app/calculator/page.tsx](file:///c:/Users/Infinity/Allianze/Desktop/Cold-room-duty-calculator/src/app/calculator/page.tsx) — Multi-step wizard configurator.
- [/src/app/dashboard/page.tsx](file:///c:/Users/Infinity/Allianze/Desktop/Cold-room-duty-calculator/src/app/dashboard/page.tsx) — Analytics breakdown page.
- [/src/app/admin/page.tsx](file:///c:/Users/Infinity/Allianze/Desktop/Cold-room-duty-calculator/src/app/admin/page.tsx) — Logs, product catalog, and countries editor.
