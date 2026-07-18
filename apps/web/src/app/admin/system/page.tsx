"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Server, Database, Globe, Clock, HardDrive } from "lucide-react";

export default function SystemPage() {
  const sysInfo = {
    version: "1.0.0",
    node: typeof process !== "undefined" ? process.version : "-",
    platform: typeof navigator !== "undefined" ? navigator.platform : "-",
    environment: process.env.NODE_ENV || "production",
    database: "PostgreSQL",
    auth: "NextAuth v5 + JWT",
    framework: "Next.js 14 (App Router)",
    ui: "Tailwind CSS + shadcn/ui",
    ai: "Multi-provider (OpenAI, Anthropic, Google, Groq, Mistral, DeepSeek, Cohere)",
  };

  const modules = [
    { name: "CRM", status: "Active", version: "1.0" },
    { name: "HRMS", status: "Active", version: "1.0" },
    { name: "Inventory", status: "Active", version: "1.0" },
    { name: "Accounting", status: "Active", version: "1.0" },
    { name: "POS", status: "Active", version: "1.0" },
    { name: "Payroll", status: "Planned", version: "-" },
    { name: "Procurement", status: "Planned", version: "-" },
    { name: "Supply Chain", status: "Planned", version: "-" },
    { name: "Manufacturing", status: "Planned", version: "-" },
    { name: "Warehouse", status: "Planned", version: "-" },
    { name: "Logistics", status: "Planned", version: "-" },
    { name: "Fleet", status: "Planned", version: "-" },
    { name: "Construction", status: "Planned", version: "-" },
    { name: "Asset", status: "Planned", version: "-" },
    { name: "Field Service", status: "Planned", version: "-" },
    { name: "Helpdesk", status: "Planned", version: "-" },
    { name: "ITSM", status: "Planned", version: "-" },
    { name: "Projects", status: "Planned", version: "-" },
    { name: "Documents", status: "Planned", version: "-" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">System</h2>
        <p className="text-muted-foreground">System configuration and health</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card><CardContent className="p-6 flex items-center gap-3"><Server className="h-8 w-8 text-primary" /><div><p className="text-sm text-muted-foreground">Version</p><p className="text-xl font-bold">{sysInfo.version}</p></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-3"><Database className="h-8 w-8 text-green-600" /><div><p className="text-sm text-muted-foreground">Database</p><p className="text-xl font-bold">{sysInfo.database}</p></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-3"><Globe className="h-8 w-8 text-blue-600" /><div><p className="text-sm text-muted-foreground">Environment</p><p className="text-xl font-bold capitalize">{sysInfo.environment}</p></div></CardContent></Card>
        <Card><CardContent className="p-6 flex items-center gap-3"><Clock className="h-8 w-8 text-purple-600" /><div><p className="text-sm text-muted-foreground">Auth</p><p className="text-xl font-bold">JWT</p></div></CardContent></Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Module Status</CardTitle></CardHeader>
        <CardContent>
          <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
            {modules.map((m) => (
              <div key={m.name} className="flex items-center justify-between p-3 rounded-lg border">
                <span className="text-sm font-medium">{m.name}</span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">v{m.version}</span>
                  <Badge variant={m.status === "Active" ? "success" : "secondary"}>{m.status}</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">Developed by Sameer Nisanka &copy; 2026. All rights reserved.</p>
    </div>
  );
}
