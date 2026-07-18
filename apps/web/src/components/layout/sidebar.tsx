"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard, Users, Target, DollarSign, GitBranch, Building2, UserCircle,
  Settings, Shield, Bot, ChevronLeft, ChevronRight,
  Package, FolderTree, Truck, ClipboardList,
  UserPlus, Building, ClipboardCheck, CalendarDays,
  BookOpen, FileText, Receipt, Wallet,
  ShoppingCart, ShoppingBag, Book,
} from "lucide-react";
import { useState } from "react";

const menuGroups = [
  {
    label: "Main",
    items: [
      { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "/docs", label: "Documentation", icon: Book },
    ],
  },
  {
    label: "CRM",
    items: [
      { href: "/crm/contacts", label: "Contacts", icon: Users },
      { href: "/crm/leads", label: "Leads", icon: Target },
      { href: "/crm/deals", label: "Deals", icon: DollarSign },
      { href: "/crm/pipelines", label: "Pipelines", icon: GitBranch },
    ],
  },
  {
    label: "HRMS",
    items: [
      { href: "/hrms/employees", label: "Employees", icon: UserPlus },
      { href: "/hrms/departments", label: "Departments", icon: Building },
      { href: "/hrms/attendance", label: "Attendance", icon: ClipboardCheck },
      { href: "/hrms/leaves", label: "Leave Mgmt", icon: CalendarDays },
    ],
  },
  {
    label: "Inventory",
    items: [
      { href: "/inventory/products", label: "Products", icon: Package },
      { href: "/inventory/categories", label: "Categories", icon: FolderTree },
      { href: "/inventory/suppliers", label: "Suppliers", icon: Truck },
      { href: "/inventory/stock", label: "Stock Movements", icon: ClipboardList },
    ],
  },
  {
    label: "POS",
    items: [
      { href: "/pos", label: "Terminal", icon: ShoppingCart },
      { href: "/pos/sessions", label: "Sessions", icon: ShoppingBag },
      { href: "/pos/orders", label: "Orders", icon: Receipt },
    ],
  },
  {
    label: "Accounting",
    items: [
      { href: "/accounting/chart-of-accounts", label: "Chart of Accounts", icon: BookOpen },
      { href: "/accounting/journal-entries", label: "Journal Entries", icon: FileText },
      { href: "/accounting/invoices", label: "Invoices", icon: Receipt },
      { href: "/accounting/payments", label: "Payments", icon: Wallet },
    ],
  },
  {
    label: "Management",
    items: [
      { href: "/admin/users", label: "Users", icon: UserCircle, adminOnly: true },
      { href: "/admin/security", label: "Security", icon: Shield, adminOnly: true },
      { href: "/admin/ai", label: "AI Models", icon: Bot, adminOnly: true },
    ],
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (href: string) => pathname === href || pathname.startsWith(href + "/");

  return (
    <aside
      className={cn(
        "flex flex-col border-r bg-sidebar text-sidebar-foreground transition-all duration-300",
        collapsed ? "w-16" : "w-64"
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-2 font-bold text-lg">
            <Building2 className="h-6 w-6 text-primary" />
            <span>ERP System</span>
          </Link>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="rounded-lg p-1.5 hover:bg-sidebar-accent"
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-2 space-y-4">
        {menuGroups.map((group) => (
          <div key={group.label}>
            {!collapsed && (
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60 mb-1">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors",
                    isActive(item.href)
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                  )}
                  title={collapsed ? item.label : undefined}
                >
                  <item.icon className="h-5 w-5 shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-2">
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          )}
        >
          <Settings className="h-5 w-5 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>
      </div>
    </aside>
  );
}
