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
import { Plus, Search, ArrowDownUp, ArrowDown, ArrowUp } from "lucide-react";
import { formatDateTime } from "@/lib/utils";
import { stockMovementSchema, STOCK_MOVEMENT_TYPES, type StockMovementInput } from "@erp/shared";

const typeColors: Record<string, "success" | "destructive" | "warning" | "default" | "secondary"> = {
  INBOUND: "success", OUTBOUND: "destructive", ADJUSTMENT: "warning", TRANSFER: "default", RETURN: "secondary",
};

const typeIcons: Record<string, any> = { INBOUND: ArrowDown, OUTBOUND: ArrowUp, ADJUSTMENT: ArrowDownUp };

export default function StockPage() {
  const [movements, setMovements] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<StockMovementInput>({ productId: "", type: "INBOUND", quantity: 1, reference: "", notes: "" });
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (typeFilter) params.set("type", typeFilter);
      const [movRes, prodRes] = await Promise.all([fetch(`/api/inventory/stock?${params}`), fetch("/api/inventory/products?limit=200")]);
      const md = await movRes.json(); const pd = await prodRes.json();
      if (md.success) setMovements(md.data);
      if (pd.success) setProducts(pd.data);
    } catch {} finally { setLoading(false); }
  }, [typeFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = stockMovementSchema.safeParse(form);
    if (!parsed.success) { toast({ title: "Validation Error", variant: "destructive" }); return; }
    const res = await fetch("/api/inventory/stock", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const data = await res.json();
    if (data.success) {
      toast({ title: "Movement recorded", variant: "success" }); setOpen(false);
      setForm({ productId: "", type: "INBOUND", quantity: 1, reference: "", notes: "" });
      fetchData();
    } else { toast({ title: "Error", description: data.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Stock Movements</h2>
          <p className="text-muted-foreground">Track inbound, outbound and adjustments</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Record Movement</Button></DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Record Stock Movement</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label>Product</Label>
                <Select value={form.productId} onValueChange={(v) => setForm({ ...form, productId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                  <SelectContent>{products.map((p: any) => <SelectItem key={p.id} value={p.id}>{p.name} ({p.sku})</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Type</Label>
                  <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>{STOCK_MOVEMENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Quantity</Label><Input type="number" min={1} value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })} /></div>
              </div>
              <div className="space-y-2"><Label>Reference (optional)</Label><Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="e.g. PO-001, Order #123" /></div>
              <div className="space-y-2"><Label>Notes</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
              <Button type="submit" className="w-full">Record Movement</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px] h-9"><SelectValue placeholder="All Types" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Types</SelectItem>
              {STOCK_MOVEMENT_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading movements...</p>
          ) : movements.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No movements recorded yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {movements.map((m: any) => {
                  const Icon = typeIcons[m.type] || ArrowDownUp;
                  return (
                    <TableRow key={m.id}>
                      <TableCell className="font-medium">{m.product?.name || m.productId}</TableCell>
                      <TableCell><Badge variant={typeColors[m.type] || "default"} className="flex items-center gap-1 w-fit"><Icon className="h-3 w-3" />{m.type}</Badge></TableCell>
                      <TableCell className="font-bold">{m.quantity}</TableCell>
                      <TableCell className="text-muted-foreground text-xs font-mono">{m.reference || "-"}</TableCell>
                      <TableCell className="text-muted-foreground max-w-[200px] truncate">{m.notes || "-"}</TableCell>
                      <TableCell className="text-muted-foreground text-sm">{formatDateTime(m.createdAt)}</TableCell>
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
