# 🌿 Bali al Parque &mdash; Restaurant Reservation System

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3FCF8E?logo=supabase)
![License](https://img.shields.io/badge/license-MIT-green)

A full-stack restaurant reservation platform built for **Bali al Parque**, a tropical-fusion restaurant in Bucaramanga, Colombia. Customers browse an interactive SVG floor plan, pick their exact table, and book in seconds. Staff manage everything from a password-protected admin dashboard with real-time maps and one-click Excel exports.

<p align="center">
  <img src="docs/screenshots/hero-placeholder.png" alt="Bali al Parque hero" width="720" />
  <br/>
  <em><!-- Replace with an actual screenshot --></em>
</p>

---

## Table of Contents

- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database Setup](#database-setup)
- [Project Structure](#project-structure)
- [Routes](#routes)
- [Database Schema](#database-schema)
- [Screenshots](#screenshots)
- [Roadmap](#roadmap)
- [License](#license)

---

## Key Features

| Category | Details |
|---|---|
| **Interactive Floor Plan** | Custom SVG maps for all 11 zones and 62 tables, rendered client-side with click-to-select UX |
| **Smart Table Merging** | Automatic adjacent-table detection lets large parties (up to 35 guests) merge consecutive tables in supported zones |
| **Availability Engine** | 2-hour table-block windows, weekend/weekday zone rules (VIP, Templo, Pantalla, Suggarnasa open Thu-Sun only), and real-time conflict checking |
| **Multi-step Booking Flow** | Guided wizard: choose date & party size, pick a zone, select tables on the map, confirm |
| **Customer Self-service** | Reservation lookup by confirmation code or email; modification and cancellation without calling the restaurant |
| **Admin Dashboard** | Password-protected panel with reservation list, status management (pending / confirmed / seated / completed / no-show / cancelled), and live statistics |
| **Live Admin Map** | Real-time SVG floor plan showing which tables are occupied, reserved, or available for the current service |
| **Customer Management** | Customer database with visit history, contact info, and document-based lookup |
| **Menu Management** | Full CRUD for menu items from the admin panel, with categories, pricing in COP, tags, and spice levels |
| **Excel Export** | One-click export of filtered reservations to `.xlsx` via ExcelJS |
| **Operational Blocks** | Admin can block specific dates, time ranges, or zones for private events or maintenance |
| **Audit Trail** | Every reservation change (create, update, cancel, assign) is logged with before/after JSON snapshots |
| **Security** | Supabase Row-Level Security, rate limiting middleware (60 req/min API, 10 req/min auth), security headers (X-Frame-Options, CSP, XSS protection) |

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org/) (App Router) |
| **Language** | [TypeScript 5](https://www.typescriptlang.org/) |
| **UI** | [React 19](https://react.dev/) + [Tailwind CSS 4](https://tailwindcss.com/) |
| **Database** | [Supabase](https://supabase.com/) (PostgreSQL + Row-Level Security + Realtime) |
| **Auth** | Server-side password check via API route + middleware rate limiting |
| **Export** | [ExcelJS](https://github.com/exceljs/exceljs) for `.xlsx` generation |
| **Deployment** | [Vercel](https://vercel.com/) |

---

## Architecture

```
Client (React 19 + Tailwind CSS 4)
  |
  |-- App Router pages (SSR + client components)
  |-- Interactive SVG floor plan (TableMap component)
  |
  v
Next.js 16 API Routes (/api/*)
  |-- Reservation CRUD
  |-- Table availability engine
  |-- Admin auth + Excel export
  |-- Menu CRUD
  |-- Customer management
  |
  v
Supabase (PostgreSQL)
  |-- reservations (core table)
  |-- customers (CRM)
  |-- menu_items (dynamic menu)
  |-- disabled_tables (admin-blocked tables)
  |-- custom_tables (admin-created tables)
  |-- operational_time_blocks (date/time blocks)
  |-- reservation_audit (change log)
  |-- Row-Level Security policies
```

---

## Getting Started

### Prerequisites

- **Node.js** 18.18+
- **npm** or **pnpm**
- A [Supabase](https://supabase.com/) project (free tier works)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/<your-username>/bali-al-parque.git
cd bali-al-parque

# 2. Install dependencies
npm install

# 3. Copy the environment template and fill in your values
cp .env.local.example .env.local

# 4. Run the database migrations (see Database Setup below)

# 5. Start the dev server
npm run dev          # default: http://localhost:3000
# or on a custom port:
npx next dev --port 3001
```

---

## Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
ADMIN_PASSWORD=<choose-a-strong-password>
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public anon key for client-side queries |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key for server-side admin operations |
| `ADMIN_PASSWORD` | Password for the `/admin` dashboard login |

---

## Database Setup

Run the SQL files in order in the **Supabase SQL Editor**:

1. `supabase/schema.sql` &mdash; Core `reservations` table + RLS policies
2. `supabase/migration_v2.sql` &mdash; Additional columns and fixes
3. `supabase/migration_v2_fix.sql` &mdash; Patch for v2
4. `supabase/migration_v3_complete.sql` &mdash; Disabled tables, customer modifications, additional RLS
5. `supabase/migration_v4_custom_tables.sql` &mdash; Admin-created custom tables
6. `supabase/migration_v5_menu.sql` &mdash; Menu items table
7. `supabase/migration_v6_menu_images.sql` &mdash; Menu image support
8. `supabase/migration_v7_operational_blocks_and_audit.sql` &mdash; Operational time blocks + audit trail

Optionally seed the menu:

```sql
-- supabase/seed_menu_from_code.sql
```

---

## Project Structure

```
bali-al-parque/
├── public/                        # Static assets
├── scripts/
│   └── seed-reservations.mjs      # Test data seeder
├── src/
│   ├── app/
│   │   ├── page.tsx               # Homepage (landing)
│   │   ├── layout.tsx             # Root layout + global styles
│   │   ├── globals.css            # Tailwind + custom CSS variables
│   │   ├── mapa-restaurante/      # Public interactive restaurant map
│   │   ├── menu/                  # Public menu display
│   │   ├── reservar/              # Multi-step booking wizard
│   │   │   ├── page.tsx           #   Step 1: Date & party info
│   │   │   ├── zona/              #   Step 2: Zone selection
│   │   │   ├── mesa/[zoneSlug]/   #   Step 3: Table selection (SVG map)
│   │   │   └── confirmacion/      #   Step 4: Confirmation
│   │   ├── mi-reserva/            # Customer reservation lookup
│   │   ├── r/[code]/              # Short-link reservation access
│   │   ├── admin/                 # Admin panel
│   │   │   ├── page.tsx           #   Login gate
│   │   │   ├── dashboard/         #   Reservations list + Excel export
│   │   │   ├── mapa/              #   Live floor plan
│   │   │   ├── clientes/          #   Customer management
│   │   │   └── menu/              #   Menu CRUD
│   │   └── api/                   # API routes
│   │       ├── reservations/      #   CRUD + lookup + meta
│   │       ├── tables/            #   Availability engine
│   │       ├── customers/         #   Customer API
│   │       ├── menu/              #   Public menu API
│   │       └── admin/             #   Login, export, table mgmt, menu mgmt
│   ├── components/
│   │   ├── TableMap.tsx           # Interactive SVG floor plan component
│   │   ├── TableAssigner.tsx      # Admin table assignment widget
│   │   ├── Header.tsx             # Navigation header
│   │   ├── Footer.tsx             # Site footer
│   │   ├── ZoneCard.tsx           # Zone selection card
│   │   ├── PackageCard.tsx        # Package/pricing card
│   │   ├── StepIndicator.tsx      # Booking wizard progress bar
│   │   └── DisclaimerBanner.tsx   # Info banner
│   ├── lib/
│   │   ├── zones-data.ts         # 11 zones, 62 tables, merge rules, day restrictions
│   │   ├── zone-layouts.ts       # SVG positions, shapes, adjacency validation
│   │   ├── types.ts              # TypeScript interfaces & shared constants
│   │   ├── supabase.ts           # Supabase client initialization
│   │   ├── admin-auth.ts         # Admin authentication helpers
│   │   ├── menu-data.ts          # Static menu fallback data
│   │   └── whatsapp.ts           # WhatsApp integration (future)
│   └── middleware.ts             # Rate limiting + security headers
├── supabase/
│   ├── schema.sql                # Base schema
│   └── migration_v2-v7*.sql      # Incremental migrations
├── test/
│   ├── stress-test.mjs           # Load/stress testing script
│   └── stress-test-report.md     # Test results
├── package.json
├── tsconfig.json
└── next.config.ts
```

---

## Routes

### Public

| Route | Description |
|---|---|
| `/` | Landing page with hero, feature highlights, and CTAs |
| `/mapa-restaurante` | Interactive SVG restaurant floor plan (view-only) |
| `/menu` | Full restaurant menu with categories, prices, and dietary tags |
| `/reservar` | Step 1 of booking: date, time, party size, contact info |
| `/reservar/zona` | Step 2: choose a restaurant zone |
| `/reservar/mesa/[zoneSlug]` | Step 3: select tables on the interactive SVG map |
| `/reservar/confirmacion` | Step 4: booking confirmation |
| `/mi-reserva` | Look up a reservation by email or confirmation code |
| `/mi-reserva/[id]` | View/modify/cancel a specific reservation |
| `/r/[code]` | Short-link direct access to a reservation |

### Admin (password-protected)

| Route | Description |
|---|---|
| `/admin` | Login page |
| `/admin/dashboard` | Reservation management: filter, status updates, Excel export, stats |
| `/admin/mapa` | Live interactive floor plan showing real-time table status |
| `/admin/clientes` | Customer database with visit tracking |
| `/admin/menu` | Menu item CRUD (add, edit, reorder, hide items) |

---

## Database Schema

```
┌──────────────────────────┐     ┌─────────────────────────┐
│      reservations        │     │       customers          │
├──────────────────────────┤     ├─────────────────────────┤
│ id (UUID, PK)            │     │ id (UUID, PK)           │
│ table_label              │     │ document_number         │
│ zone_slug / zone_name    │     │ first_name / last_name  │
│ merged_tables (TEXT[])   │     │ email / phone           │
│ reservation_date / _time │     │ visit_count             │
│ party_size               │     │ last_visit              │
│ first_name / last_name   │     └─────────────────────────┘
│ email / phone            │
│ document_number          │     ┌─────────────────────────┐
│ special_requests         │     │      menu_items          │
│ allergies                │     ├─────────────────────────┤
│ package_id / package_name│     │ id (UUID, PK)           │
│ status (enum)            │     │ category / category_icon│
│ source (web/admin/walkin)│     │ name / description      │
│ customer_id (FK)         │     │ price_cop (INT)         │
│ assigned_by_admin        │     │ tag / spicy / is_hidden │
│ cancelled_by             │     │ sort_order              │
│ seated_at / completed_at │     └─────────────────────────┘
│ created_at / updated_at  │
└──────────────────────────┘     ┌─────────────────────────┐
                                 │  operational_time_blocks │
┌──────────────────────────┐     ├─────────────────────────┤
│    disabled_tables       │     │ id (UUID, PK)           │
├──────────────────────────┤     │ block_date              │
│ zone_slug (PK)           │     │ start_time / end_time   │
│ table_label (PK)         │     │ zone_slug (nullable)    │
│ reason                   │     │ reason                  │
└──────────────────────────┘     └─────────────────────────┘

┌──────────────────────────┐     ┌─────────────────────────┐
│    custom_tables         │     │   reservation_audit     │
├──────────────────────────┤     ├─────────────────────────┤
│ id (UUID, PK)            │     │ id (UUID, PK)           │
│ zone_slug                │     │ reservation_id (FK)     │
│ table_label              │     │ actor (admin/client/sys)│
│ capacity                 │     │ action (CRUD enum)      │
└──────────────────────────┘     │ before / after (JSONB)  │
                                 └─────────────────────────┘
```

All tables use **Row-Level Security**. Public users can create and view reservations; only the service role can perform admin operations.

---

## Screenshots

> **TODO:** Add screenshots to a `docs/screenshots/` folder and update the paths below.

| View | Screenshot |
|---|---|
| Landing Page | `docs/screenshots/landing.png` |
| Interactive Map | `docs/screenshots/map.png` |
| Booking Flow | `docs/screenshots/booking.png` |
| Admin Dashboard | `docs/screenshots/admin-dashboard.png` |
| Admin Live Map | `docs/screenshots/admin-map.png` |
| Menu Page | `docs/screenshots/menu.png` |

---

## Roadmap

- [ ] WhatsApp Business integration for booking confirmations
- [ ] Email notifications (confirmation, reminders)
- [ ] Vercel production deployment
- [ ] Multi-language support (EN / ES)
- [ ] Analytics dashboard with charts (occupancy, peak hours)

---

## License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  Built with 🌴 for <strong>Bali al Parque</strong> &mdash; Bucaramanga, Colombia
</p>
