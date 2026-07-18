"use client";
import { useSession, signOut } from "next-auth/react";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User, Shield, Bell, Search, Command, Users, Target, Package, DollarSign, Building2, FileText, ShoppingCart } from "lucide-react";
import Link from "next/link";

const SEARCH_ITEMS = [
  { label: "Dashboard", href: "/dashboard", icon: Building2, category: "Main" },
  { label: "Contacts", href: "/crm/contacts", icon: Users, category: "CRM" },
  { label: "Leads", href: "/crm/leads", icon: Target, category: "CRM" },
  { label: "Deals", href: "/crm/deals", icon: DollarSign, category: "CRM" },
  { label: "Pipelines", href: "/crm/pipelines", icon: GitBranch, category: "CRM" },
  { label: "Products", href: "/inventory/products", icon: Package, category: "Inventory" },
  { label: "Employees", href: "/hrms/employees", icon: Users, category: "HRMS" },
  { label: "Invoices", href: "/accounting/invoices", icon: FileText, category: "Accounting" },
  { label: "POS Terminal", href: "/pos", icon: ShoppingCart, category: "POS" },
  { label: "Users", href: "/admin/users", icon: Users, category: "Admin" },
  { label: "Settings", href: "/settings", icon: Settings, category: "Main" },
];

function SearchBar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setOpen((o) => !o); } };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = query ? SEARCH_ITEMS.filter((i) => i.label.toLowerCase().includes(query.toLowerCase()) || i.category.toLowerCase().includes(query.toLowerCase())) : [];

  return (
    <div ref={ref} className="relative w-72">
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 w-full rounded-lg border bg-background px-3 py-1.5 text-sm text-muted-foreground hover:border-primary/50 transition-colors"
      >
        <Search className="h-4 w-4" />
        <span className="flex-1 text-left">Search modules...</span>
        <kbd className="hidden sm:inline-flex items-center gap-1 rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
          <Command className="h-3 w-3" />K
        </kbd>
      </button>
      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-lg border bg-background shadow-lg">
          <div className="p-2">
            <Input
              placeholder="Search..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="border-0 shadow-none focus-visible:ring-0"
              autoFocus
            />
          </div>
          <div className="max-h-64 overflow-y-auto">
            {filtered.length === 0 && query && <p className="px-3 py-4 text-center text-sm text-muted-foreground">No results.</p>}
            {filtered.slice(0, 10).map((item) => (
              <button
                key={item.href}
                onClick={() => { router.push(item.href); setOpen(false); setQuery(""); }}
                className="flex items-center gap-3 w-full px-3 py-2 text-sm hover:bg-muted transition-colors"
              >
                <item.icon className="h-4 w-4 text-muted-foreground" />
                <span>{item.label}</span>
                <span className="ml-auto text-xs text-muted-foreground">{item.category}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const { data: session } = useSession();
  const user = session?.user as { name?: string; email?: string; role?: string } | undefined;
  const initials = user?.name?.split(" ").map((n) => n[0]).join("").toUpperCase() || "U";

  return (
    <header className="flex h-14 items-center justify-between border-b bg-background px-6">
      <div className="flex items-center gap-4">
        <SearchBar />
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">3</span>
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9">
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.name}</p>
                <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                {user?.role && (
                  <p className="text-xs leading-none text-muted-foreground mt-1">Role: {user.role}</p>
                )}
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href="/profile"><User className="mr-2 h-4 w-4" /> Profile</Link>
            </DropdownMenuItem>
            {(user?.role === "ADMIN" || user?.role === "SUPER_ADMIN") && (
              <DropdownMenuItem asChild>
                <Link href="/admin"><Shield className="mr-2 h-4 w-4" /> Admin Panel</Link>
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => signOut({ callbackUrl: "/login" })}>
              <LogOut className="mr-2 h-4 w-4" /> Sign Out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

// Need to import these used by SearchBar
import { Settings, GitBranch } from "lucide-react";
