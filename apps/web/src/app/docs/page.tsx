"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Printer, Download, Building2, Terminal, Database, Globe, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function DocsPage() {
  return (
    <div className="max-w-4xl mx-auto space-y-8 py-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex justify-center">
          <div className="p-4 rounded-2xl bg-primary/10">
            <Building2 className="h-12 w-12 text-primary" />
          </div>
        </div>
        <h1 className="text-4xl font-bold tracking-tight">ERP System Documentation</h1>
        <p className="text-lg text-muted-foreground">Complete installation, configuration, and usage guide</p>
        <p className="text-sm font-medium">Developed by Sameer Nisanka &copy; 2026</p>
        <div className="flex justify-center gap-3">
          <Button onClick={() => window.print()}><Printer className="mr-2 h-4 w-4" /> Print Docs</Button>
          <Button variant="outline" onClick={() => { const el = document.getElementById("docs-content"); if (el) { const blob = new Blob([el.outerHTML], { type: "text/html" }); /* User can save as PDF via print */ } }}>
            <Download className="mr-2 h-4 w-4" /> Save as PDF
          </Button>
        </div>
      </div>

      <div id="docs-content" className="space-y-8">
        {/* 1. Overview */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-2xl"><Building2 className="h-6 w-6" /> 1. System Overview</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p>ERP System is a comprehensive, production-ready Enterprise Resource Planning platform built with modern web technologies. It includes 19+ modules covering CRM, HRMS, Inventory, Accounting, POS, and more.</p>
            <div className="grid gap-2 md:grid-cols-2">
              <div className="p-3 rounded-lg border"><strong>Frontend:</strong> Next.js 14 (App Router)</div>
              <div className="p-3 rounded-lg border"><strong>Database:</strong> PostgreSQL + Prisma ORM</div>
              <div className="p-3 rounded-lg border"><strong>Auth:</strong> NextAuth v5 + JWT + bcryptjs</div>
              <div className="p-3 rounded-lg border"><strong>UI:</strong> Tailwind CSS + shadcn/ui + Radix</div>
              <div className="p-3 rounded-lg border"><strong>API:</strong> REST (Next.js Route Handlers)</div>
              <div className="p-3 rounded-lg border"><strong>AI:</strong> 15+ models (OpenAI, Claude, Gemini, etc.)</div>
            </div>
          </CardContent>
        </Card>

        {/* 2. Installation - Local */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-2xl"><Terminal className="h-6 w-6" /> 2. Local Installation</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <h3 className="font-semibold text-lg">Prerequisites</h3>
            <ul className="list-disc pl-5 space-y-1 text-sm">
              <li>Node.js &ge; 20.x</li>
              <li>pnpm &ge; 9.x (install: <code className="bg-muted px-1 rounded">npm install -g pnpm</code>)</li>
              <li>PostgreSQL &ge; 14.x (running locally or Docker)</li>
              <li>Git</li>
            </ul>

            <h3 className="font-semibold text-lg mt-4">Step-by-Step Installation</h3>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 1: Clone the Repository</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono">git clone &lt;repository-url&gt;
cd erp-system</pre>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 2: Install Dependencies</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono">pnpm install</pre>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 3: Configure Environment Variables</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono"># Copy example env files
copy apps\web\.env.example apps\web\.env
copy packages\database\.env.example packages\database\.env

# Edit apps/web/.env with your database URL:
# DATABASE_URL=postgresql://user:password@localhost:5432/erp_db
# AUTH_SECRET=your-random-secret-here
# Set AI API keys as needed (optional)</pre>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 4: Setup Database</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono">pnpm db:push
pnpm db:seed</pre>
                <p className="text-xs text-muted-foreground mt-1">This creates tables and populates demo data</p>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 5: Generate Prisma Client &amp; Build</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono">pnpm db:generate
pnpm build</pre>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 6: Start Development Server</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono">pnpm dev</pre>
                <p className="text-xs text-muted-foreground mt-1">Open <Link href="http://localhost:3000" className="text-primary underline">http://localhost:3000</Link></p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 3. Installation - Live Server */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-2xl"><Globe className="h-6 w-6" /> 3. Live Server / Vercel Deployment</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <h3 className="font-semibold text-lg">Deploy to Vercel (Recommended)</h3>
            <div className="space-y-3">
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 1: Push to GitHub</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono">git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/erp-system.git
git push -u origin main</pre>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 2: Create Vercel Project</p>
                <ul className="list-disc pl-5 text-sm mt-1">
                  <li>Go to <Link href="https://vercel.com" className="text-primary underline">vercel.com</Link> and import your GitHub repo</li>
                  <li>Set Framework Preset: <strong>Next.js</strong></li>
                  <li>Root Directory: <strong>apps/web</strong></li>
                  <li>Build Command: <strong>cd ../.. &amp;&amp; pnpm build --filter=@erp/web</strong></li>
                </ul>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 3: Set Environment Variables (Vercel Dashboard)</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono">DATABASE_URL=postgresql://...
AUTH_SECRET=your-random-secret
AUTH_URL=https://your-domain.vercel.app
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app</pre>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Step 4: Deploy</p>
                <ul className="list-disc pl-5 text-sm mt-1">
                  <li>Vercel will automatically deploy on every git push</li>
                  <li>Use <strong>Vercel Postgres</strong> or any PostgreSQL provider (Supabase, Neon, AWS RDS)</li>
                  <li>Run migrations: <code className="bg-muted px-1 rounded">pnpm db:push</code> (via local terminal connected to same DB)</li>
                  <li>Seed data: <code className="bg-muted px-1 rounded">pnpm db:seed</code></li>
                </ul>
              </div>
              <div className="p-3 rounded-lg bg-muted/50">
                <p className="font-medium">Alternative: Traditional Server (cPanel, Nginx)</p>
                <pre className="mt-1 p-2 bg-background rounded border text-sm font-mono"># Build the application
pnpm install
pnpm build

# Start with PM2 (process manager)
npm install -g pm2
pm2 start apps/web/node_modules/.bin/next --name "erp" -- start -p 3000

# Or use systemd service
# Point nginx/apache reverse proxy to localhost:3000</pre>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 4. Database Configuration */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-2xl"><Database className="h-6 w-6" /> 4. Database Configuration</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p>The system uses PostgreSQL with Prisma ORM. Key scripts:</p>
            <div className="grid gap-2">
              <div className="p-3 rounded-lg border text-sm"><code className="font-mono">pnpm db:generate</code> — Generate Prisma client</div>
              <div className="p-3 rounded-lg border text-sm"><code className="font-mono">pnpm db:push</code> — Push schema to database</div>
              <div className="p-3 rounded-lg border text-sm"><code className="font-mono">pnpm db:migrate</code> — Create/run migrations</div>
              <div className="p-3 rounded-lg border text-sm"><code className="font-mono">pnpm db:seed</code> — Seed demo data</div>
              <div className="p-3 rounded-lg border text-sm"><code className="font-mono">pnpm db:studio</code> — Open Prisma Studio GUI</div>
            </div>
            <p className="text-sm mt-2">The database URL format: <code className="bg-muted px-1 rounded">postgresql://USER:PASSWORD@HOST:PORT/DATABASE</code></p>
          </CardContent>
        </Card>

        {/* 5. Logging In */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-2xl"><Building2 className="h-6 w-6" /> 5. How to Use — Demo Credentials</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p>After seeding, use these accounts to log in:</p>
            <div className="grid gap-3 md:grid-cols-3">
              <div className="p-4 rounded-xl border-2 border-red-200 bg-red-50">
                <p className="font-bold text-red-700">Super Admin</p>
                <p className="text-sm mt-1">admin@erp.com</p>
                <p className="text-sm font-mono bg-red-100 px-2 py-0.5 rounded inline-block mt-1">admin123</p>
                <p className="text-xs text-red-600 mt-2">Full system access, user management, AI config</p>
              </div>
              <div className="p-4 rounded-xl border-2 border-blue-200 bg-blue-50">
                <p className="font-bold text-blue-700">Manager</p>
                <p className="text-sm mt-1">manager@erp.com</p>
                <p className="text-sm font-mono bg-blue-100 px-2 py-0.5 rounded inline-block mt-1">user123</p>
                <p className="text-xs text-blue-600 mt-2">Can manage teams, approve leaves, view reports</p>
              </div>
              <div className="p-4 rounded-xl border-2 border-green-200 bg-green-50">
                <p className="font-bold text-green-700">Regular User</p>
                <p className="text-sm mt-1">user@erp.com</p>
                <p className="text-sm font-mono bg-green-100 px-2 py-0.5 rounded inline-block mt-1">user123</p>
                <p className="text-xs text-green-600 mt-2">Basic access to assigned modules</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 6. Modules Guide */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-2xl"><Building2 className="h-6 w-6" /> 6. Modules Overview &amp; Usage</CardTitle></CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 rounded-lg border-l-4 border-blue-500">
              <h3 className="font-bold text-lg">CRM (Customer Relationship Management)</h3>
              <ul className="list-disc pl-5 text-sm mt-2 space-y-1">
                <li><strong>Contacts:</strong> Manage customers, partners, and leads. Search, filter, and export.</li>
                <li><strong>Leads:</strong> Track potential deals through stages (New → Contacted → Qualified → Won/Lost).</li>
                <li><strong>Deals:</strong> Manage sales opportunities with pipeline stages, probability, and expected close dates.</li>
                <li><strong>Pipelines:</strong> Customize sales stages with colors and probabilities per stage.</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg border-l-4 border-pink-500">
              <h3 className="font-bold text-lg">HRMS (Human Resource Management)</h3>
              <ul className="list-disc pl-5 text-sm mt-2 space-y-1">
                <li><strong>Employees:</strong> Staff directory with position, department, salary, and contact info.</li>
                <li><strong>Departments:</strong> Organize company structure with color-coded departments.</li>
                <li><strong>Attendance:</strong> Daily check-in/out tracking with status (Present/Late/Absent/Half-day).</li>
                <li><strong>Leave Management:</strong> Request, approve/reject leaves with balance tracking.</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg border-l-4 border-cyan-500">
              <h3 className="font-bold text-lg">Inventory Management</h3>
              <ul className="list-disc pl-5 text-sm mt-2 space-y-1">
                <li><strong>Products:</strong> Full product catalog with SKU, barcode, pricing, images, and stock levels.</li>
                <li><strong>Categories:</strong> Organize products with color-coded categories and sub-categories.</li>
                <li><strong>Suppliers:</strong> Vendor management with contact details and product associations.</li>
                <li><strong>Stock Movements:</strong> Track inbound, outbound, adjustments, and transfers.</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg border-l-4 border-amber-500">
              <h3 className="font-bold text-lg">Accounting &amp; Finance</h3>
              <ul className="list-disc pl-5 text-sm mt-2 space-y-1">
                <li><strong>Chart of Accounts:</strong> Full double-entry accounting with Asset/Liability/Equity/Revenue/Expense types.</li>
                <li><strong>Journal Entries:</strong> Create balanced entries with auto-validation of debits vs credits.</li>
                <li><strong>Invoices:</strong> Create, send, and manage invoices with line items, tax, and payment tracking.</li>
                <li><strong>Payments:</strong> Record payments against invoices with multiple payment methods.</li>
                <li><strong>Printable Invoices:</strong> View and print professional invoices (browser print / PDF).</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg border-l-4 border-indigo-500">
              <h3 className="font-bold text-lg">POS (Point of Sale)</h3>
              <ul className="list-disc pl-5 text-sm mt-2 space-y-1">
                <li><strong>Terminal:</strong> Full POS terminal with product search, cart management, and checkout.</li>
                <li><strong>Sessions:</strong> Open/close cash register sessions with cash tracking.</li>
                <li><strong>Orders:</strong> View order history filtered by session with payment details.</li>
                <li>Supports: Cash, Credit/Debit Card, Mobile Payment.</li>
              </ul>
            </div>
            <div className="p-4 rounded-lg border-l-4 border-purple-500">
              <h3 className="font-bold text-lg">Admin Panel</h3>
              <ul className="list-disc pl-5 text-sm mt-2 space-y-1">
                <li><strong>User Management:</strong> View and manage all system users with role assignments.</li>
                <li><strong>Security:</strong> Audit logs, API key generation, and access control.</li>
                <li><strong>AI Models:</strong> Configure free and paid AI models from 7+ providers.</li>
                <li><strong>Audit Logs:</strong> Complete system activity history for compliance.</li>
                <li><strong>System:</strong> Version info, module status, and system configuration.</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* 7. Features */}
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-2xl"><ArrowRight className="h-6 w-6" /> 7. Key Features</CardTitle></CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="p-3 rounded-lg border"><strong>🔐 Authentication &amp; Authorization</strong><br /><span className="text-sm text-muted-foreground">JWT-based with role-based access (Super Admin, Admin, Manager, User)</span></div>
              <div className="p-3 rounded-lg border"><strong>🔍 Global Search</strong><br /><span className="text-sm text-muted-foreground">Press Ctrl+K to search all modules instantly</span></div>
              <div className="p-3 rounded-lg border"><strong>📊 Real-time Dashboard</strong><br /><span className="text-sm text-muted-foreground">Live stats for contacts, deals, products, employees, and more</span></div>
              <div className="p-3 rounded-lg border"><strong>📄 Printable Invoices</strong><br /><span className="text-sm text-muted-foreground">Professional invoice layout with print/PDF support</span></div>
              <div className="p-3 rounded-lg border"><strong>🤖 AI Integration</strong><br /><span className="text-sm text-muted-foreground">15+ AI models from 7 providers with custom API key support</span></div>
              <div className="p-3 rounded-lg border"><strong>📱 Responsive Design</strong><br /><span className="text-sm text-muted-foreground">Works on desktop, tablet, and mobile devices</span></div>
              <div className="p-3 rounded-lg border"><strong>🔑 API Keys</strong><br /><span className="text-sm text-muted-foreground">Generate and manage API keys for external integrations</span></div>
              <div className="p-3 rounded-lg border"><strong>📋 Audit Trail</strong><br /><span className="text-sm text-muted-foreground">Complete logging of all system actions for compliance</span></div>
            </div>
          </CardContent>
        </Card>

        {/* 8. Troubleshooting */}
        <Card>
          <CardHeader><CardTitle className="text-2xl">8. Troubleshooting</CardTitle></CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <strong className="text-yellow-800">Prisma generate fails</strong>
              <p className="text-yellow-700">Use the local binary: <code className="bg-yellow-100 px-1 rounded">.\node_modules\.bin\prisma generate --schema=packages/database/prisma/schema.prisma</code></p>
            </div>
            <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <strong className="text-yellow-800">Seed script bcryptjs error</strong>
              <p className="text-yellow-700">Ensure bcryptjs is installed: <code className="bg-yellow-100 px-1 rounded">pnpm add bcryptjs --filter @erp/database</code></p>
            </div>
            <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <strong className="text-yellow-800">Login not working</strong>
              <p className="text-yellow-700">Run <code className="bg-yellow-100 px-1 rounded">pnpm db:seed</code> to create demo accounts. Check AUTH_SECRET in .env.</p>
            </div>
            <div className="p-3 rounded-lg bg-yellow-50 border border-yellow-200">
              <strong className="text-yellow-800">Build errors</strong>
              <p className="text-yellow-700">Run <code className="bg-yellow-100 px-1 rounded">pnpm install</code> then <code className="bg-yellow-100 px-1 rounded">pnpm db:generate</code> before building.</p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center border-t pt-6">
          <p className="font-semibold text-lg">Developed by Sameer Nisanka &copy; 2026</p>
          <p className="text-sm text-muted-foreground">All rights reserved. Version 1.0.0</p>
        </div>
      </div>

      <style jsx global>{`
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { margin: 1.5cm; size: A4; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
}
