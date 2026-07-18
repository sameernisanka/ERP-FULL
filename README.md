# ERP System

**Complete Enterprise Resource Planning Platform**  
Developed by **Sameer Nisanka** © 2026

A production-ready ERP system with 19+ integrated modules including CRM, HRMS, Inventory, Accounting, POS, and AI-powered automation. Built with Next.js 14, Prisma, PostgreSQL, and modern web technologies.

---

## Quick Start

### Prerequisites
- Node.js ≥ 20.x
- pnpm ≥ 9.x (`npm install -g pnpm`)
- PostgreSQL ≥ 14.x

### Installation (Local)

```bash
# 1. Clone
git clone <repository-url>
cd erp-system

# 2. Install dependencies
pnpm install

# 3. Configure environment
copy apps\web\.env.example apps\web\.env
# Edit apps/web/.env — set DATABASE_URL and AUTH_SECRET

# 4. Setup database
pnpm db:push        # Create tables
pnpm db:seed        # Seed demo data

# 5. Generate Prisma client & build
pnpm db:generate
pnpm build

# 6. Start development
pnpm dev
```

Open **http://localhost:3000**

### Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| **Super Admin** | admin@erp.com | admin123 |
| **Manager** | manager@erp.com | user123 |
| **Regular User** | user@erp.com | user123 |

---

## Deployment (Vercel)

```bash
# 1. Push code to GitHub

# 2. Import to Vercel
# - Framework: Next.js
# - Root directory: apps/web
# - Build command: cd ../.. && pnpm build --filter=@erp/web

# 3. Set environment variables in Vercel dashboard:
# - DATABASE_URL (use Vercel Postgres or any PostgreSQL provider)
# - AUTH_SECRET
# - AUTH_URL
# - NEXT_PUBLIC_APP_URL

# 4. Deploy — Vercel auto-deploys on every git push
```

---

## Modules

| Module | Status | Description |
|--------|--------|-------------|
| CRM | ✅ Active | Contacts, Leads, Deals, Pipelines |
| HRMS | ✅ Active | Employees, Departments, Attendance, Leaves |
| Inventory | ✅ Active | Products, Categories, Suppliers, Stock |
| Accounting | ✅ Active | Chart of Accounts, Journal Entries, Invoices, Payments |
| POS | ✅ Active | Terminal, Sessions, Orders |
| Payroll | 📋 Planned | Salary & payroll processing |
| Procurement | 📋 Planned | Purchase orders & vendor management |
| Supply Chain | 📋 Planned | End-to-end supply chain |
| Manufacturing | 📋 Planned | Production & BOM management |
| Warehouse | 📋 Planned | Multi-warehouse management |
| Logistics | 📋 Planned | Shipping & delivery tracking |
| Fleet | 📋 Planned | Vehicle & driver management |
| Construction | 📋 Planned | Project & resource planning |
| Asset | 📋 Planned | Fixed asset tracking |
| Field Service | 📋 Planned | On-site service management |
| Helpdesk | 📋 Planned | Ticket & support system |
| ITSM | 📋 Planned | IT service management |
| Projects | 📋 Planned | Project management |
| Documents | 📋 Planned | Document management |

---

## Features

- **🔐 Authentication & Authorization** — JWT-based with role-based access (Super Admin, Admin, Manager, User)
- **🔍 Global Search** — Press `Ctrl+K` to instantly search all modules
- **📊 Real-time Dashboard** — Live stats for contacts, deals, products, employees, and more
- **📄 Printable Invoices** — Professional invoice layout with print/PDF support
- **🤖 AI Integration** — 15+ AI models from 7 providers with custom API key support
- **📱 Responsive Design** — Works on desktop, tablet, and mobile
- **🔑 API Keys** — Generate and manage API keys for external integrations
- **📋 Audit Trail** — Complete logging of all system actions for compliance
- **🎨 Customizable** — Fully themeable with Tailwind CSS and shadcn/ui components

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14 (App Router) |
| **Database** | PostgreSQL + Prisma ORM |
| **Auth** | NextAuth v5 + JWT + bcryptjs |
| **UI** | Tailwind CSS + shadcn/ui + Radix UI |
| **API** | REST (Next.js Route Handlers) |
| **Validation** | Zod |
| **AI** | 15+ models (OpenAI, Anthropic, Google, Groq, Mistral, DeepSeek, Cohere) |
| **Monorepo** | pnpm workspaces + Turborepo |

---

## Project Structure

```
erp-system/
├── apps/
│   └── web/                  # Next.js frontend + API routes
│       └── src/
│           ├── app/          # Pages & API routes (App Router)
│           ├── components/   # UI & layout components
│           └── lib/          # Auth, DB, API utilities
├── packages/
│   ├── database/             # Prisma schema & client
│   │   └── prisma/
│   │       └── schema.prisma # All 28 models
│   └── shared/               # Zod validations, constants, types
├── turbo.json                # Turborepo config
└── package.json              # Root workspace
```

---

## Scripts

```bash
pnpm dev              # Start development servers
pnpm build            # Production build
pnpm lint             # Lint all packages
pnpm db:push          # Push schema to database
pnpm db:migrate       # Create database migrations
pnpm db:seed          # Seed demo data
pnpm db:generate      # Generate Prisma client
pnpm db:studio        # Open Prisma Studio GUI
```

---

## Documentation

Full documentation is available at **/docs** route after starting the application, or by visiting [http://localhost:3000/docs](http://localhost:3000/docs). The documentation covers:

- System overview & architecture
- Local installation (step-by-step)
- Live server / Vercel deployment
- Database configuration
- How to use each module
- Demo credentials & quick login
- Troubleshooting guide

---

## License

Developed by **Sameer Nisanka** © 2026. All rights reserved.

---

*Built with Next.js, Prisma, PostgreSQL, Tailwind CSS*
