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
import { Plus, Search, FileText, DollarSign, Trash2 } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import { invoiceSchema, INVOICE_STATUSES, type InvoiceInput } from "@erp/shared";

const statusColors: Record<string, "secondary" | "warning" | "success" | "destructive" | "default"> = {
  DRAFT: "secondary", SENT: "warning", PAID: "success", OVERDUE: "destructive", CANCELLED: "default", REFUNDED: "secondary",
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<any>({ customerName: "", customerEmail: "", customerAddress: "", date: new Date().toISOString().split("T")[0], dueDate: "", status: "DRAFT", taxRate: 0, notes: "", lines: [{ description: "", quantity: 1, unitPrice: 0 }] });
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (statusFilter) params.set("status", statusFilter);
      const r = await fetch(`/api/accounting/invoices?${params}`); const d = await r.json();
      if (d.success) setInvoices(d.data);
    } catch {} finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const addLine = () => setForm({ ...form, lines: [...form.lines, { description: "", quantity: 1, unitPrice: 0 }] });
  const updateLine = (idx: number, field: string, value: any) => {
    const lines = [...form.lines]; lines[idx][field] = value; setForm({ ...form, lines });
  };
  const removeLine = (idx: number) => setForm({ ...form, lines: form.lines.filter((_: any, i: number) => i !== idx) });

  const calcSubtotal = form.lines.reduce((s: number, l: any) => s + (l.quantity * l.unitPrice), 0);
  const calcTax = calcSubtotal * (form.taxRate / 100);
  const calcTotal = calcSubtotal + calcTax;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = invoiceSchema.safeParse(form);
    if (!parsed.success) { toast({ title: "Validation Error", description: parsed.error.errors[0]?.message, variant: "destructive" }); return; }
    const res = await fetch("/api/accounting/invoices", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const d = await res.json();
    if (d.success) { toast({ title: "Invoice created", variant: "success" }); setOpen(false); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/accounting/invoices/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const d = await res.json();
    if (d.success) { toast({ title: `Invoice ${status.toLowerCase()}`, variant: "success" }); fetchData(); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Invoices</h2>
          <p className="text-muted-foreground">Create and manage customer invoices</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Create Invoice</Button></DialogTrigger>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>Create Invoice</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label>Customer Name</Label><Input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} /></div>
                <div className="space-y-2"><Label>Tax Rate (%)</Label><Input type="number" value={form.taxRate} onChange={(e) => setForm({ ...form, taxRate: parseFloat(e.target.value) || 0 })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required /></div>
                <div className="space-y-2"><Label>Due Date</Label><Input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><Label>Line Items</Label><Button type="button" variant="outline" size="sm" onClick={addLine}>+ Add Item</Button></div>
                {form.lines.map((line: any, idx: number) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input className="flex-1" placeholder="Description" value={line.description} onChange={(e) => updateLine(idx, "description", e.target.value)} required />
                    <Input type="number" className="w-20" placeholder="Qty" value={line.quantity} onChange={(e) => updateLine(idx, "quantity", parseFloat(e.target.value) || 0)} />
                    <Input type="number" className="w-24" placeholder="Price" value={line.unitPrice} onChange={(e) => updateLine(idx, "unitPrice", parseFloat(e.target.value) || 0)} />
                    <span className="text-sm w-20 text-right">{(line.quantity * line.unitPrice).toFixed(2)}</span>
                    {form.lines.length > 1 && <Button type="button" variant="ghost" size="icon" onClick={() => removeLine(idx)}><Trash2 className="h-4 w-4" /></Button>}
                  </div>
                ))}
                <div className="flex justify-end gap-4 text-sm pt-2 border-t">
                  <span>Subtotal: {formatCurrency(calcSubtotal)}</span>
                  <span>Tax ({form.taxRate}%): {formatCurrency(calcTax)}</span>
                  <span className="font-bold">Total: {formatCurrency(calcTotal)}</span>
                </div>
              </div>
              <Button type="submit" className="w-full">Create Invoice</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] h-9"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              {INVOICE_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : invoices.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No invoices yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice #</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Due Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Subtotal</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((inv: any) => (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono text-xs font-medium">{inv.invoiceNumber}</TableCell>
                    <TableCell>{inv.customerName}</TableCell>
                    <TableCell className="text-sm">{formatDate(inv.date)}</TableCell>
                    <TableCell className="text-sm">{inv.dueDate ? formatDate(inv.dueDate) : "-"}</TableCell>
                    <TableCell><Badge variant={statusColors[inv.status] || "default"}>{inv.status}</Badge></TableCell>
                    <TableCell>{formatCurrency(inv.subtotal)}</TableCell>
                    <TableCell className="font-bold">{formatCurrency(inv.total)}</TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {inv.status === "DRAFT" && <Button variant="ghost" size="sm" onClick={() => updateStatus(inv.id, "SENT")}>Send</Button>}
                        {(inv.status === "SENT" || inv.status === "OVERDUE") && <Button variant="ghost" size="sm" onClick={() => updateStatus(inv.id, "PAID")}>Pay</Button>}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
