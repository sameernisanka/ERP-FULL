"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, BookOpen, Trash2 } from "lucide-react";
import { chartAccountSchema, ACCOUNT_TYPES, type ChartAccountInput } from "@erp/shared";

const typeColors: Record<string, "default" | "success" | "destructive" | "warning" | "info"> = {
  ASSET: "default", LIABILITY: "warning", EQUITY: "success", REVENUE: "info", EXPENSE: "destructive",
};

export default function ChartOfAccountsPage() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ChartAccountInput>({ code: "", name: "", type: "ASSET", description: "" });
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try { const r = await fetch("/api/accounting/accounts"); const d = await r.json(); if (d.success) setAccounts(d.data); } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = chartAccountSchema.safeParse(form);
    if (!parsed.success) { toast({ title: "Validation Error", variant: "destructive" }); return; }
    const res = await fetch("/api/accounting/accounts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const d = await res.json();
    if (d.success) { toast({ title: "Account created", variant: "success" }); setOpen(false); setForm({ code: "", name: "", type: "ASSET", description: "" }); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const deleteAccount = async (id: string) => {
    const res = await fetch(`/api/accounting/accounts/${id}`, { method: "DELETE" });
    const d = await res.json();
    if (d.success) { toast({ title: "Deleted", variant: "success" }); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Chart of Accounts</h2>
          <p className="text-muted-foreground">Manage your financial account structure</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Account</Button></DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Add Account</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Code</Label><Input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required placeholder="e.g. 1000" /></div>
                <div className="space-y-2"><Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{ACCOUNT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
              <div className="space-y-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <Button type="submit" className="w-full">Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : accounts.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No accounts yet.</p>
          ) : (
            <div className="divide-y">
              {accounts.map((a: any) => (
                <div key={a.id} className="flex items-center justify-between p-4 hover:bg-muted/50">
                  <div className="flex items-center gap-3">
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm text-muted-foreground">{a.code}</span>
                        <span className="font-medium">{a.name}</span>
                        <Badge variant={typeColors[a.type] || "default"}>{a.type}</Badge>
                        {!a.isActive && <Badge variant="destructive">Inactive</Badge>}
                      </div>
                      {a.description && <p className="text-xs text-muted-foreground mt-0.5">{a.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant="secondary">{a._count?.journalLines || 0} entries</Badge>
                    <Button variant="ghost" size="icon" onClick={() => deleteAccount(a.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
