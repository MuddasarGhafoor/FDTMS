<div align="center">

<img src="app/icon.svg" alt="FDTMS logo" width="96" />

# FDTMS - Flood Donation Tracking Management System

A role-based web platform for coordinating flood relief. Victims request aid, NGOs and government providers manage stock, staff verify and assign requests, and admins oversee the whole process with exportable reports.

[![Live Demo](https://img.shields.io/badge/Live_Demo-fdtms.vercel.app-1a5f7a?style=for-the-badge&logo=vercel&logoColor=white)](https://fdtms.vercel.app/)

![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-4169E1?logo=postgresql&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?logo=vercel&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-1a5f7a)](LICENSE)

</div>

<p align="center">
  <img src="docs/screenshots/home.png" alt="FDTMS landing page" width="100%" />
</p>

| Portal selection | Victim registration |
| :---: | :---: |
| ![Portal selection page](docs/screenshots/portals.png) | ![Victim registration form](docs/screenshots/victim-register.png) |

## Table of contents

- [About](#about)
- [Features](#features)
- [How an aid request flows](#how-an-aid-request-flows)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Database](#database)
- [Getting started](#getting-started)
- [Deployment](#deployment)
- [Demo notice](#demo-notice)
- [Roadmap](#roadmap)
- [License](#license)

## About

When floods hit, relief often goes to the wrong place, gets duplicated, or can't be traced back to a donor. **FDTMS** gives every step of the relief process an owner and a status: from victim registration through to a delivery the victim has confirmed. The workflow is designed around Pakistan's flood relief context (CNIC-based identity, district-level coordination, NGO and government providers).

## Features

### Four role-based portals

| Portal | What users can do |
| --- | --- |
| **Victim** | Self-register (admin approval required) · submit aid requests with items, quantities and urgency · track request status live · confirm when aid is received · view request history |
| **Provider** (NGO / Govt) | Register an organisation (admin approval required) · add stock batches · view live inventory and stock history · see assigned deliveries · mark a delivery as done or cancel it · view assignment history |
| **Staff** | Register victims in the field · review pending requests · see only providers with enough stock for every requested item · assign or cancel requests · track request history |
| **Admin** | Manage aid types · add and edit staff · approve, reject or deactivate victims and providers · view system-wide inventory · generate 10 summary and 5 per-person reports · export reports to CSV or PDF |

### Highlights

- **Role-based access**: Next.js middleware keeps each user inside their own portal.
- **Account status gating**: pending, rejected or inactive accounts can open only their dashboard and profile.
- **Smart provider matching**: when assigning a request, staff see only approved providers whose inventory covers every requested item.
- **Automatic stock accounting**: assigning a request reserves stock, and a cancelled assignment returns it. Every stock addition is logged as a batch.
- **Two-step delivery confirmation**: the provider marks an assignment delivered, then the victim confirms receipt.
- **Reports and exports**: staff and provider leaderboards, aid distribution, urgency and damage breakdowns, and request timelines, all exportable to CSV and PDF.
- **Responsive UI** for desktop and mobile.

## How an aid request flows

```mermaid
flowchart LR
    A([Victim submits request]) -->|Pending| B{Staff review}
    B -->|Cancel| X([Cancelled])
    B -->|Assign provider<br/>stock reserved| C[Assigned]
    C -->|Provider cancels<br/>stock returned| B
    C -->|Provider marks delivered| D[Pending confirmation]
    D -->|Victim confirms receipt| E([Delivered])
```

Victim and provider accounts start as **Pending**. An admin must approve them before victims can request aid or providers can receive assignments.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | [Next.js 14](https://nextjs.org/) (App Router, Server Components, Server Actions, Route Handlers) |
| UI | React 18, custom CSS, [Font Awesome 6](https://fontawesome.com/) |
| Database | PostgreSQL on [Neon](https://neon.tech/) via `@neondatabase/serverless` |
| Exports | [jsPDF](https://github.com/parallax/jsPDF) + [jspdf-autotable](https://github.com/simonbengtsson/jsPDF-AutoTable), [PapaParse](https://www.papaparse.com/) |
| Hosting | [Vercel](https://vercel.com/) |

## Project structure

```text
app/
├── (auth)/          # Login and registration pages for each role
├── admin/           # Aid types, staff, victims, providers, inventory, reports
├── staff/           # Requests, provider assignment, victim registration, history
├── provider/        # Inventory, stock history, assignments
├── victim/          # Aid requests and history
├── api/             # Auth, provider deliver/cancel, staff inventory lookup
├── login/           # Portal picker
├── restricted/      # Shown to pending or inactive accounts
└── page.js          # Public landing page
components/          # Layouts, navbar, sidebar, auth forms, shared UI
config/              # Dashboard stat-card definitions
lib/
├── db.js            # Neon client and query helpers
├── auth.js          # Session helper
├── fdtms.sql        # Database schema and sample data
├── stats.ts         # Dashboard statistics queries
└── exportUtils.js   # CSV and PDF export
styles/              # Global, public, portal and responsive styles
middleware.js        # Role-based route protection
```

## Database

```mermaid
erDiagram
    person ||--o| admin : "is a"
    person ||--o| staff : "is a"
    person ||--o| provider : "is a"
    person ||--o| victim : "is a"
    victim ||--o{ victimneed : submits
    victimneed ||--|{ needdetail : contains
    provider ||--o{ aidstock : adds
    aidstock ||--|{ aiddetail : contains
    provider ||--o{ inventory : holds
    victimneed ||--o{ aidassignment : "fulfilled by"
    provider ||--o{ aidassignment : delivers
    staff ||--o{ aidassignment : creates
    aid ||--o{ needdetail : "requested as"
    aid ||--o{ aiddetail : "stocked as"
    aid ||--o{ inventory : "tracked as"
```

| Table | Purpose |
| --- | --- |
| `person` | Shared identity: name, CNIC, contact details, credentials, role |
| `admin`, `staff`, `provider`, `victim` | Role-specific details and approval status |
| `aid` | Catalogue of aid types (food, water, medicine, tents and so on) |
| `aidstock`, `aiddetail` | Each stock batch a provider adds, and the items in it |
| `inventory` | Current available quantity per provider and aid type |
| `victimneed`, `needdetail` | A victim's request and the items requested |
| `aidassignment` | Links a request to a provider and staff member, and tracks delivery |

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18.17 or later
- [pnpm](https://pnpm.io/) (npm or yarn also work)
- A PostgreSQL database. A free [Neon](https://neon.tech/) project is the easiest option.

### 1. Clone and install

```bash
git clone https://github.com/MuddasarGhafoor/FDTMS.git
cd FDTMS
pnpm install
```

### 2. Configure the environment

Create a `.env.local` file in the project root:

```env
DATABASE_URL_UNPOOLED=postgresql://<user>:<password>@<host>/<database>?sslmode=require
```

### 3. Set up the database

Open the Neon SQL editor (or `psql`) and run the `CREATE TABLE` statements and the default `aid` inserts from [`lib/fdtms.sql`](lib/fdtms.sql).

There is no admin sign-up page, so create the first admin account directly:

```sql
WITH new_person AS (
  INSERT INTO person (fname, lname, cnic, gender, role, username, password)
  VALUES ('System', 'Admin', '00000-0000000-0', 'Male', 'Admin', 'admin', 'change-this-password')
  RETURNING id
)
INSERT INTO admin (person_id) SELECT id FROM new_person;
```

### 4. Run the app

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Sign in through the **Admin Portal** and add staff from **Staff → Add New Staff**. Then register victims and providers from their portals and approve them as admin.

### Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Create a production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | Run Next.js linting |

## Deployment

The live version runs on Vercel with a Neon database:

1. Import the repository into [Vercel](https://vercel.com/new).
2. Add a `DATABASE_URL_UNPOOLED` environment variable. If you connect a database through Vercel's Neon integration, it's added automatically.
3. Deploy.

## Demo notice

FDTMS is a demo project. To make every portal easy to explore, each login page suggests existing accounts for that role when you focus the username field. Authentication is intentionally simple, so add proper password hashing and signed sessions before storing real personal data.

## Roadmap

- [ ] Hash passwords (bcrypt or argon2)
- [ ] Signed or encrypted sessions (for example Auth.js or iron-session)
- [ ] Turn off demo account suggestions in production
- [ ] Email or SMS notifications when a request changes status
- [ ] Automated tests for the request and assignment workflow

## License

Released under the [MIT License](LICENSE). © 2026 Muddasar Ali Ghafoor and Nafeesa Mushtaq.

---

<div align="center">

Built by [MuddasarGhafoor](https://github.com/MuddasarGhafoor) and [Nafeesa-Mushtaq](https://github.com/Nafeesa-Mushtaq) · [Live demo](https://fdtms.vercel.app/)

</div>
