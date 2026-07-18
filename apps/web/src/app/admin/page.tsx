"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Shield, Bot, Activity, Server, Key } from "lucide-react";
import Link from "next/link";

const adminCards = [
  { href: "/admin/users", label: "User Management", desc: "Manage users, roles & permissions", icon: Users, color: "text-blue-600", bg: "bg-blue-100" },
  { href: "/admin/security", label: "Security", desc: "Audit logs, API keys & access control", icon: Shield, color: "text-red-600", bg: "bg-red-100" },
  { href: "/admin/ai", label: "AI Models", desc: "Configure free & paid AI models", icon: Bot, color: "text-purple-600", bg: "bg-purple-100" },
  { href: "/admin/audit", label: "Audit Logs", desc: "View all system activity logs", icon: Activity, color: "text-orange-600", bg: "bg-orange-100" },
  { href: "/admin/api-keys", label: "API Keys", desc: "Manage API integrations", icon: Key, color: "text-green-600", bg: "bg-green-100" },
  { href: "/admin/system", label: "System", desc: "System configuration & health", icon: Server, color: "text-gray-600", bg: "bg-gray-100" },
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Admin Panel</h2>
        <p className="text-muted-foreground">System administration and configuration</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {adminCards.map((card) => (
          <Link key={card.href} href={card.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${card.bg}`}>
                    <card.icon className={`h-6 w-6 ${card.color}`} />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{card.label}</CardTitle>
                    <p className="text-sm text-muted-foreground">{card.desc}</p>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
