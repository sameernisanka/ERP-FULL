"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Wallet, Building2, CreditCard } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import { paymentSchema, PAYMENT_METHODS, type PaymentInput } from "@erp/shared";

const methodIcons: Record<string, any> = { BANK_TRANSFER: Building2, CASH: Wallet, CREDIT_CARD: CreditCard };

export default function PaymentsPage() {
  const [payments, setPayments] = useState<any[]>([]);
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<PaymentInput>({ invoiceId: "", amount: 0, method: "BANK_TRANSFER", reference: "", date: new Date().toISOString().split("T")[0], notes: "" });
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [pRes, iRes] = await Promise.all([fetch("/api/accounting/payments?limit=100"), fetch("/api/accounting/invoices?limit=200")]);
      const pd = await pRes.json(); const id = await iRes.json();
      if (pd.success) setPayments(pd.data);
      if (id.success) setInvoices(id.data);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = paymentSchema.safeParse(form);
    if (!parsed.success) { toast({ title: "Validation Error", variant: "destructive" }); return; }
    const res = await fetch("/api/accounting/payments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const d = await res.json();
    if (d.success) { toast({ title: "Payment recorded", variant: "success" }); setOpen(false); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Payments</h2>
          <p className="text-muted-foreground">Record and track payments received</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Record Payment</Button></DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Record Payment</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label>Invoice (optional)</Label>
                <Select value={form.invoiceId} onValueChange={(v) => setForm({ ...form, invoiceId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select invoice" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No invoice</SelectItem>
                    {invoices.filter((i: any) => i.status !== "PAID" && i.status !== "CANCELLED").map((i: any) => (
                      <SelectItem key={i.id} value={i.id}>{i.invoiceNumber} - {i.customerName} ({formatCurrency(i.total)})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Amount ($)</Label><Input type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: parseFloat(e.target.value) || 0 })} required /></div>
                <div className="space-y-2"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
              </div>
              <div className="space-y-2"><Label>Method</Label>
                <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{m.replace("_", " ")}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Reference</Label><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} /></div>
              <Button type="submit" className="w-full">Record Payment</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent>
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : payments.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No payments recorded yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Reference</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p: any) => {
                  const Icon = methodIcons[p.method] || Wallet;
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="text-sm">{formatDate(p.date)}</TableCell>
                      <TableCell className="font-mono text-xs">{p.invoice?.invoiceNumber || "-"}</TableCell>
                      <TableCell>{p.invoice?.customerName || "-"}</TableCell>
                      <TableCell className="font-bold">{formatCurrency(p.amount)}</TableCell>
                      <TableCell><div className="flex items-center gap-1"><Icon className="h-3 w-3" />{p.method.replace("_", " ")}</div></TableCell>
                      <TableCell className="text-muted-foreground text-xs">{p.reference || "-"}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
