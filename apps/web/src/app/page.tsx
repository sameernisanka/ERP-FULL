"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Building2, ArrowRight, CheckCircle, BookOpen, Users, Package, DollarSign, ShoppingCart, Bot, Shield } from "lucide-react";

const features = [
  "CRM - Contacts, Leads, Deals & Pipeline Management",
  "HRMS - Employees, Attendance & Leave Management",
  "Inventory - Stock, Products & Warehouse Tracking",
  "Accounting - Invoices, Payments & Financial Reports",
  "POS - Point of Sale Terminal & Order Management",
  "AI-Powered Automation & Smart Assistants (15+ Models)",
  "Real-time Analytics & Dashboard Reporting",
  "Role-Based Access Control (Admin, Manager, User)",
  "Audit Logs & API Key Management",
  "Global Search (Ctrl+K) & Print-Ready Documents",
];

const modules = [
  { icon: Users, name: "CRM", desc: "Contacts, Leads, Deals", color: "text-blue-600", bg: "bg-blue-100" },
  { icon: Users, name: "HRMS", desc: "Employees, Attendance, Leaves", color: "text-pink-600", bg: "bg-pink-100" },
  { icon: Package, name: "Inventory", desc: "Products, Stock, Suppliers", color: "text-cyan-600", bg: "bg-cyan-100" },
  { icon: DollarSign, name: "Accounting", desc: "Invoices, Payments, Reports", color: "text-amber-600", bg: "bg-amber-100" },
  { icon: ShoppingCart, name: "POS", desc: "Terminal, Sessions, Orders", color: "text-indigo-600", bg: "bg-indigo-100" },
  { icon: Bot, name: "AI", desc: "15+ Models, Multi-Provider", color: "text-purple-600", bg: "bg-purple-100" },
  { icon: Shield, name: "Admin", desc: "Users, Security, Audit", color: "text-red-600", bg: "bg-red-100" },
  { icon: BookOpen, name: "Docs", desc: "Installation & Usage Guide", color: "text-green-600", bg: "bg-green-100" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl">
            <Building2 className="h-6 w-6 text-primary" />
            <span>ERP System</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
          <h1 className="text-5xl font-bold tracking-tight sm:text-6xl mb-6">
            Enterprise Resource Planning
            <span className="text-primary block mt-2">All-in-One Platform</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-10">
            Complete business management suite with 19 integrated modules. CRM, HRMS, Inventory,
            Accounting, POS, and AI-powered automation — all in real-time.
          </p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <Link href="/register">
              <Button size="lg" className="text-lg px-8">
                Start Free Trial <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="text-lg px-8">
                Sign In
              </Button>
            </Link>
            <Link href="/docs">
              <Button size="lg" variant="outline" className="text-lg px-8">
                <BookOpen className="mr-2 h-5 w-5" /> Documentation
              </Button>
            </Link>
          </div>
        </section>

        {/* Modules */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center mb-12">Available Modules</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {modules.map((m) => (
              <div key={m.name} className="flex items-start gap-4 p-5 rounded-xl bg-white/60 backdrop-blur-sm border hover:shadow-md transition-shadow">
                <div className={`p-3 rounded-xl ${m.bg}`}>
                  <m.icon className={`h-5 w-5 ${m.color}`} />
                </div>
                <div>
                  <h3 className="font-semibold">{m.name}</h3>
                  <p className="text-sm text-muted-foreground">{m.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Features */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-center mb-12">Everything your business needs</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((feat) => (
              <div key={feat} className="flex items-start gap-3 p-4 rounded-lg bg-white/50 backdrop-blur-sm border">
                <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <span className="text-sm">{feat}</span>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t bg-white/50 py-12 text-center">
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex justify-center mb-4">
            <Building2 className="h-8 w-8 text-primary" />
          </div>
          <p className="text-lg font-semibold">Developed by Sameer Nisanka &copy; 2026</p>
          <p className="text-sm text-muted-foreground mt-1">All rights reserved. Version 1.0.0</p>
          <div className="flex justify-center gap-4 mt-4 text-sm">
            <Link href="/docs" className="text-primary hover:underline">Documentation</Link>
            <Link href="/login" className="text-primary hover:underline">Sign In</Link>
            <Link href="/register" className="text-primary hover:underline">Register</Link>
          </div>
          <p className="text-xs text-muted-foreground mt-4">
            Built with Next.js, Prisma, PostgreSQL, Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
}
