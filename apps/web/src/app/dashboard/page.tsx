"use client";
import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Target, DollarSign, TrendingUp, Activity, Calendar, Package, ShoppingCart, UserPlus, FileText } from "lucide-react";
import Link from "next/link";
import { formatDateTime, formatCurrency } from "@/lib/utils";

type DashboardStats = {
  contacts: number; leads: number; deals: number; winRate: number;
  products: number; employees: number; invoices: number; orders: number;
  totalRevenue: number; pendingLeaves: number;
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [activity, setActivity] = useState<any[]>([]);

  const fetchStats = useCallback(async () => {
    try {
      const [sRes, aRes] = await Promise.all([
        fetch("/api/dashboard/stats"),
        fetch("/api/admin/audit?limit=10"),
      ]);
      const sd = await sRes.json();
      const ad = await aRes.json();
      if (sd.success) setStats(sd.data);
      if (ad.success) setActivity(ad.data || []);
    } catch {}
  }, []);

  useEffect(() => { fetchStats(); }, [fetchStats]);

  const statCards = [
    { label: "Contacts", value: stats?.contacts ?? 0, icon: Users, color: "text-blue-600", bg: "bg-blue-100", href: "/crm/contacts" },
    { label: "Active Leads", value: stats?.leads ?? 0, icon: Target, color: "text-orange-600", bg: "bg-orange-100", href: "/crm/leads" },
    { label: "Deals Value", value: formatCurrency(stats?.totalRevenue ?? 0), icon: DollarSign, color: "text-green-600", bg: "bg-green-100", href: "/crm/deals" },
    { label: "Win Rate", value: `${stats?.winRate ?? 0}%`, icon: TrendingUp, color: "text-purple-600", bg: "bg-purple-100", href: "/crm/pipelines" },
    { label: "Products", value: stats?.products ?? 0, icon: Package, color: "text-cyan-600", bg: "bg-cyan-100", href: "/inventory/products" },
    { label: "Employees", value: stats?.employees ?? 0, icon: UserPlus, color: "text-pink-600", bg: "bg-pink-100", href: "/hrms/employees" },
    { label: "Invoices", value: stats?.invoices ?? 0, icon: FileText, color: "text-amber-600", bg: "bg-amber-100", href: "/accounting/invoices" },
    { label: "POS Orders", value: stats?.orders ?? 0, icon: ShoppingCart, color: "text-indigo-600", bg: "bg-indigo-100", href: "/pos/orders" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground">
            Welcome back, {session?.user?.name || "User"}! Here&apos;s your business overview.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">Developed by Sameer Nisanka &copy; 2026</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat) => (
          <Link key={stat.label} href={stat.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="flex items-center gap-4 p-6">
                <div className={`p-3 rounded-xl ${stat.bg}`}>
                  <stat.icon className={`h-6 w-6 ${stat.color}`} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-2xl font-bold">{stats === null ? "..." : stat.value}</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-5 w-5" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            {activity.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">No recent activity.</p>
            ) : (
              <div className="space-y-3">
                {activity.map((act: any, i: number) => (
                  <div key={act.id || i} className="flex items-center gap-3">
                    <div className={`p-2 rounded-full ${
                      act.action === "LOGIN" ? "bg-blue-100" :
                      act.action === "CREATE" ? "bg-green-100" :
                      act.action === "DELETE" ? "bg-red-100" : "bg-gray-100"
                    }`}>
                      <Activity className={`h-4 w-4 ${
                        act.action === "LOGIN" ? "text-blue-600" :
                        act.action === "CREATE" ? "text-green-600" :
                        act.action === "DELETE" ? "text-red-600" : "text-gray-600"
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        <Badge variant="secondary" className="mr-1 text-[10px]">{act.action}</Badge>
                        {act.entity} {act.entityId ? `#${act.entityId.substring(0, 6)}` : ""}
                      </p>
                      <p className="text-xs text-muted-foreground">{act.createdAt ? formatDateTime(act.createdAt) : ""}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5" />
              Quick Links
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/crm/contacts" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
              <Users className="h-4 w-4 text-blue-600" /> <span className="text-sm">Manage Contacts</span>
            </Link>
            <Link href="/inventory/products" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
              <Package className="h-4 w-4 text-cyan-600" /> <span className="text-sm">View Products</span>
            </Link>
            <Link href="/pos" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
              <ShoppingCart className="h-4 w-4 text-indigo-600" /> <span className="text-sm">POS Terminal</span>
            </Link>
            <Link href="/accounting/invoices" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
              <FileText className="h-4 w-4 text-amber-600" /> <span className="text-sm">New Invoice</span>
            </Link>
            <Link href="/hrms/employees" className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
              <UserPlus className="h-4 w-4 text-pink-600" /> <span className="text-sm">Employees</span>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
