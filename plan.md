# PROJECT

You are a Senior Full Stack Engineer, Senior UI/UX Designer and Enterprise Solution Architect.

Build a production-ready application called

ColdCo UK Landed Cost Estimator

The application will integrate directly with Odoo ERP through REST/XML-RPC APIs.

This application is NOT just an import duty calculator.

It is an intelligent quotation and landed cost estimation platform specifically for Cold Rooms, Freezer Rooms and Commercial Refrigeration Equipment imported into the United Kingdom.

The application should look like a premium SaaS platform.

Think

Apple
Stripe
Linear
Vercel
Framer

-------------------------------------------------------
OBJECTIVES
-------------------------------------------------------

Allow customers to

• Configure a Cold Room
• Configure a Freezer Room
• Select refrigeration equipment
• Calculate import duty
• Calculate Import VAT
• Calculate shipping costs
• Estimate landed cost
• Save calculations
• Download PDF
• Request quotation from ColdCo

-------------------------------------------------------
TECH STACK
-------------------------------------------------------

Framework

Next.js 15 (App Router)

Language

TypeScript

Styling

Tailwind CSS

ShadCN UI

Animations

Framer Motion

Charts

Recharts

Icons

Lucide React

Forms

React Hook Form

Validation

Zod

State Management

Zustand

API

Next.js Route Handlers

Authentication

NextAuth

Database

PostgreSQL

ORM

Prisma

PDF

React PDF

Deployment

Vercel

-------------------------------------------------------
ODDO INTEGRATION
-------------------------------------------------------

The application must connect with Odoo.

Use Odoo REST API or XMLRPC.

Synchronize

Products

Categories

Product Images

Pricing

Product Variants

Customers

Sales Orders

Quotations

Countries

Currencies

Taxes

Store all quotation requests back inside Odoo.

When user clicks

Request Quote

Automatically create

CRM Lead

Quotation

Customer

inside Odoo.

-------------------------------------------------------
PROJECT STRUCTURE
-------------------------------------------------------

app/

(auth)

(login)

(register)

dashboard/

calculator/

quotation/

products/

settings/

admin/

api/

components/

layout/

lib/

hooks/

services/

types/

utils/

styles/

public/

prisma/

-------------------------------------------------------
APPLICATION FLOW
-------------------------------------------------------

Landing Page

↓

Product Selection

↓

Room Configuration

↓

Country

↓

Shipping

↓

Import Details

↓

Cost Summary

↓

Quotation

↓

Odoo

-------------------------------------------------------
LANDING PAGE
-------------------------------------------------------

Hero

Large illustration

Heading

UK Import Cost Calculator

Sub Heading

Estimate the Total Landed Cost of Commercial Refrigeration Equipment Imported into the UK.

Buttons

Start Calculator

Request Quote

View Products

Sections

Features

Why ColdCo

Import Process

FAQ

Testimonials

-------------------------------------------------------
STEP 1

SELECT PRODUCT
-------------------------------------------------------

Cards

Cold Room

Freezer Room

Cold Room Panels

Sliding Door

Hinged Door

Condensing Unit

Evaporator

Shelving

Compressor

Accessories

Each Card

Image

Icon

Description

-------------------------------------------------------
STEP 2

ROOM CONFIGURATION
-------------------------------------------------------

Length

Width

Height

Panel Thickness

Door Type

Room Temperature

Floor Type

Room Volume

Automatically calculate

Panel Quantity

Door Size

Cooling Capacity

Suggested Condensing Unit

Suggested Evaporator

-------------------------------------------------------
STEP 3

COUNTRY
-------------------------------------------------------

Searchable Dropdown

Flags

Country Name

Trade Agreement

Automatically load

Duty %

Restrictions

Documents

-------------------------------------------------------
STEP 4

IMPORT DETAILS
-------------------------------------------------------

Incoterms

EXW

FOB

CIF

DAP

DDP

Shipping

Sea

Air

Road

Rail

Freight

Insurance

Port Charges

Customs Clearance

Other Charges

-------------------------------------------------------
STEP 5

PRODUCT VALUE
-------------------------------------------------------

Product Price

Currency

Quantity

Automatic Exchange Rate

-------------------------------------------------------
STEP 6

HMRC LOOKUP
-------------------------------------------------------

Automatically determine

Commodity Code

Import Duty

VAT

Trade Preference

Restrictions

Required Documentation

Never ask users for HS Codes.

-------------------------------------------------------
STEP 7

CALCULATOR
-------------------------------------------------------

Formula

Customs Value

=

Product Value

+

Freight

+

Insurance

Duty

=

Customs Value

×

Duty %

VAT

=

(Customs Value + Duty + Charges)

×

VAT %

Total

=

Product

+

Freight

+

Insurance

+

Duty

+

VAT

+

Charges

-------------------------------------------------------
RESULT PAGE
-------------------------------------------------------

Premium Dashboard

Large Total Cost Card

Animated Counter

Breakdown Cards

Product

Shipping

Duty

VAT

Insurance

Port Charges

Other Charges

Charts

Pie Chart

Progress Bar

Timeline

Savings Suggestions

-------------------------------------------------------
AI INSIGHTS
-------------------------------------------------------

Generate

Import duty represents 3% of total cost.

Shipping is your highest expense.

Changing Incoterm to FOB may reduce cost.

Air freight increases landed cost by approximately 35%.

-------------------------------------------------------
EXPORT
-------------------------------------------------------

Download PDF

Email Estimate

Print

Save

Share

-------------------------------------------------------
REQUEST QUOTE
-------------------------------------------------------

Collect

Name

Company

Email

Telephone

Country

Message

When submitted

Create CRM Lead

Create Contact

Create Quotation

inside Odoo

Automatically attach

Calculation Summary

PDF

-------------------------------------------------------
ADMIN PANEL
-------------------------------------------------------

Manage

Countries

Commodity Codes

Duty Rates

VAT Rates

Currencies

Exchange Rates

Shipping Rates

Products

Odoo Sync

Logs

Users

-------------------------------------------------------
DATABASE
-------------------------------------------------------

Users

Products

Countries

CommodityCodes

DutyRates

VATRates

Currencies

Quotes

SavedCalculations

ShippingRates

AuditLogs

-------------------------------------------------------
NEXT.JS API
-------------------------------------------------------

/api/products

/api/calculator

/api/hmrc

/api/countries

/api/shipping

/api/quotes

/api/odoo

/api/auth

-------------------------------------------------------
ODDO SERVICES
-------------------------------------------------------

lib/

odoo.ts

productService.ts

quotationService.ts

crmService.ts

customerService.ts

pricingService.ts

taxService.ts

-------------------------------------------------------
RESPONSIVE
-------------------------------------------------------

Mobile First

Tablet

Desktop

UltraWide

-------------------------------------------------------
MOBILE UX
-------------------------------------------------------

Bottom Navigation

Sticky Calculate Button

Progress Stepper

Swipe Navigation

Large Inputs

One Thumb Design

-------------------------------------------------------
PERFORMANCE
-------------------------------------------------------

Server Components

Image Optimization

Dynamic Imports

Lazy Loading

Caching

Streaming

-------------------------------------------------------
SECURITY
-------------------------------------------------------

JWT

Rate Limiting

Input Validation

CSRF Protection

Secure API

Environment Variables

-------------------------------------------------------
CODE QUALITY
-------------------------------------------------------

Use

SOLID Principles

Reusable Components

Type Safety

Clean Architecture

Repository Pattern

Service Pattern

Error Boundaries

Loading Skeletons

Toast Notifications

Accessibility

WCAG AA

SEO

OpenGraph

Schema.org

-------------------------------------------------------
DELIVERABLES
-------------------------------------------------------

Generate

Complete Folder Structure

Next.js Source Code

Prisma Schema

API Routes

Odoo Integration Layer

Reusable Components

Tailwind Theme

Dark Mode

Calculation Engine

Charts

PDF Export

Responsive Layout

Animations

Production Ready Code

Enterprise-Level Architecture

Well Documented