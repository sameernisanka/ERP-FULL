"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, DollarSign } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";
import { dealSchema, DEAL_STATUSES, type DealInput } from "@erp/shared";

const statusColors: Record<string, "success" | "destructive" | "secondary" | "default"> = {
  OPEN: "default", WON: "success", LOST: "destructive", ABANDONED: "secondary",
};

export default function DealsPage() {
  const [deals, setDeals] = useState<any[]>([]);
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<DealInput>({ title: "", contactId: "", pipelineId: "", stageId: "", value: 0, currency: "USD", probability: 0, status: "OPEN" });
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (statusFilter) params.set("status", statusFilter);
      const [dealsRes, pipelinesRes, contactsRes] = await Promise.all([
        fetch(`/api/crm/deals?${params}`), fetch("/api/crm/pipelines"), fetch("/api/crm/contacts?limit=100"),
      ]);
      const dealsData = await dealsRes.json();
      const pipelinesData = await pipelinesRes.json();
      const contactsData = await contactsRes.json();
      if (dealsData.success) setDeals(dealsData.data);
      if (pipelinesData.success) setPipelines(pipelinesData.data);
      if (contactsData.success) setContacts(contactsData.data);
    } catch {} finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = dealSchema.safeParse(form);
    if (!parsed.success) { toast({ title: "Validation Error", variant: "destructive" }); return; }
    const res = await fetch("/api/crm/deals", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const data = await res.json();
    if (data.success) {
      toast({ title: "Deal created", variant: "success" }); setOpen(false);
      setForm({ title: "", contactId: "", pipelineId: "", stageId: "", value: 0, currency: "USD", probability: 0, status: "OPEN" });
      fetchData();
    } else { toast({ title: "Error", description: data.error, variant: "destructive" }); }
  };

  const selectedPipeline = pipelines.find((p) => p.id === form.pipelineId);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Deals</h2>
          <p className="text-muted-foreground">Track your sales pipeline and Close deals</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Deal</Button></DialogTrigger>
          <DialogContent className="sm:max-w-lg">
            <DialogHeader><DialogTitle>Add Deal</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Pipeline</Label>
                  <Select value={form.pipelineId} onValueChange={(v) => setForm({ ...form, pipelineId: v, stageId: "" })}>
                    <SelectTrigger><SelectValue placeholder="Select pipeline" /></SelectTrigger>
                    <SelectContent>{pipelines.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Stage</Label>
                  <Select value={form.stageId} onValueChange={(v) => setForm({ ...form, stageId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger>
                    <SelectContent>{selectedPipeline?.stages?.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Value ($)</Label><Input type="number" value={form.value} onChange={(e) => setForm({ ...form, value: parseFloat(e.target.value) || 0 })} /></div>
                <div className="space-y-2"><Label>Probability (%)</Label><Input type="number" min={0} max={100} value={form.probability} onChange={(e) => setForm({ ...form, probability: parseInt(e.target.value) || 0 })} /></div>
              </div>
              <div className="space-y-2"><Label>Contact</Label>
                <Select value={form.contactId} onValueChange={(v) => setForm({ ...form, contactId: v })}>
                  <SelectTrigger><SelectValue placeholder="Select contact (optional)" /></SelectTrigger>
                  <SelectContent>{contacts.map((c) => <SelectItem key={c.id} value={c.id}>{c.firstName} {c.lastName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">Save Deal</Button>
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
              {DEAL_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading deals...</p>
          ) : deals.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No deals yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Pipeline</TableHead>
                  <TableHead>Stage</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead>Prob.</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Close Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deals.map((deal) => (
                  <TableRow key={deal.id}>
                    <TableCell className="font-medium">{deal.title}</TableCell>
                    <TableCell>{deal.contact ? `${deal.contact.firstName} ${deal.contact.lastName}` : "-"}</TableCell>
                    <TableCell>{deal.pipeline?.name}</TableCell>
                    <TableCell><Badge style={{ backgroundColor: deal.stage?.color }} className="text-white">{deal.stage?.name}</Badge></TableCell>
                    <TableCell><div className="flex items-center gap-1"><DollarSign className="h-3 w-3" />{formatCurrency(deal.value, deal.currency)}</div></TableCell>
                    <TableCell>{deal.probability}%</TableCell>
                    <TableCell><Badge variant={statusColors[deal.status] || "default"}>{deal.status}</Badge></TableCell>
                    <TableCell className="text-muted-foreground text-sm">{deal.expectedClose ? formatDate(deal.expectedClose) : "-"}</TableCell>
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
