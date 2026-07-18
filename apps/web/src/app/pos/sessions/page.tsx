"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { Plus, DollarSign, Clock, XCircle } from "lucide-react";

export default function SessionsPage() {
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [closeOpen, setCloseOpen] = useState<string | null>(null);
  const [closingCash, setClosingCash] = useState("");
  const [notes, setNotes] = useState("");
  const [openCash, setOpenCash] = useState("");
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try { const r = await fetch("/api/pos/sessions"); const d = await r.json(); if (d.success) setSessions(d.data); } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openSession = async () => {
    const res = await fetch("/api/pos/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ openingCash: parseFloat(openCash) || 0 }) });
    const d = await res.json();
    if (d.success) { toast({ title: "Session opened", variant: "success" }); setOpen(false); setOpenCash(""); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const closeSession = async (id: string) => {
    const res = await fetch(`/api/pos/sessions/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ closingCash: parseFloat(closingCash) || 0, notes }) });
    const d = await res.json();
    if (d.success) { toast({ title: "Session closed", variant: "success" }); setCloseOpen(null); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">POS Sessions</h2>
          <p className="text-muted-foreground">Manage cash register sessions</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Open Session</Button></DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader><DialogTitle>Open POS Session</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Opening Cash</Label><Input type="number" value={openCash} onChange={(e) => setOpenCash(e.target.value)} /></div>
              <Button onClick={openSession} className="w-full">Open Session</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (<p className="col-span-full text-center py-8 text-muted-foreground">Loading...</p>
        ) : sessions.length === 0 ? (<p className="col-span-full text-center py-8 text-muted-foreground">No sessions.</p>
        ) : sessions.map((s: any) => (
          <Card key={s.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{s.sessionNumber}</CardTitle>
                <Badge variant={s.status === "OPEN" ? "success" : "secondary"}>{s.status}</Badge>
              </div>
              <CardDescription>
                {s.status === "OPEN" ? `Opened ${formatDateTime(s.openedAt)}` : `Closed ${s.closedAt ? formatDateTime(s.closedAt) : "-"}`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span>Opening Cash</span><span>{formatCurrency(s.openingCash)}</span></div>
                <div className="flex justify-between"><span>Total Sales</span><span className="font-bold">{formatCurrency(s.totalSales)}</span></div>
                {s.closingCash != null && <div className="flex justify-between"><span>Closing Cash</span><span>{formatCurrency(s.closingCash)}</span></div>}
                <div className="flex justify-between"><span>Orders</span><span><Badge variant="secondary">{s._count?.orders || 0}</Badge></span></div>
              </div>
              {s.status === "OPEN" && (
                <Button variant="outline" className="w-full mt-3" onClick={() => { setCloseOpen(s.id); setClosingCash(""); setNotes(""); }}>
                  <XCircle className="mr-2 h-4 w-4" /> Close Session
                </Button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={!!closeOpen} onOpenChange={(v) => { if (!v) setCloseOpen(null); }}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>Close Session</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Closing Cash</Label><Input type="number" value={closingCash} onChange={(e) => setClosingCash(e.target.value)} /></div>
            <div className="space-y-2"><Label>Notes</Label><Input value={notes} onChange={(e) => setNotes(e.target.value)} /></div>
            <Button onClick={() => closeOpen && closeSession(closeOpen)} className="w-full">Close Session</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
