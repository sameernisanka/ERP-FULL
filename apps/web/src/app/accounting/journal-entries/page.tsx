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
import { Plus, FileText, Trash2 } from "lucide-react";
import { formatDate, formatCurrency } from "@/lib/utils";

export default function JournalEntriesPage() {
  const [entries, setEntries] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [reference, setReference] = useState("");
  const [lines, setLines] = useState([{ accountId: "", debit: 0, credit: 0, description: "" }]);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [eRes, aRes] = await Promise.all([fetch("/api/accounting/journal-entries?limit=100"), fetch("/api/accounting/accounts")]);
      const ed = await eRes.json(); const ad = await aRes.json();
      if (ed.success) setEntries(ed.data);
      if (ad.success) setAccounts(ad.data);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const addLine = () => setLines([...lines, { accountId: "", debit: 0, credit: 0, description: "" }]);
  const removeLine = (idx: number) => setLines(lines.filter((_, i) => i !== idx));
  const updateLine = (idx: number, field: string, value: any) => {
    const newLines = [...lines];
    (newLines as any)[idx][field] = value;
    setLines(newLines);
  };

  const totalDebit = lines.reduce((s, l) => s + l.debit, 0);
  const totalCredit = lines.reduce((s, l) => s + l.credit, 0);
  const isBalanced = Math.abs(totalDebit - totalCredit) < 0.001;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBalanced) { toast({ title: "Debit and credit must balance", variant: "destructive" }); return; }
    if (!description) { toast({ title: "Description is required", variant: "destructive" }); return; }
    const res = await fetch("/api/accounting/journal-entries", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date, description, reference, lines: lines.filter((l) => l.accountId && (l.debit > 0 || l.credit > 0)) }),
    });
    const d = await res.json();
    if (d.success) { toast({ title: "Journal entry created", variant: "success" }); setOpen(false); setDescription(""); setLines([{ accountId: "", debit: 0, credit: 0, description: "" }]); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Journal Entries</h2>
          <p className="text-muted-foreground">Record double-entry bookkeeping transactions</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> New Entry</Button></DialogTrigger>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader><DialogTitle>New Journal Entry</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2"><Label>Date</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required /></div>
                <div className="space-y-2 col-span-2"><Label>Description</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} required /></div>
              </div>
              <div className="space-y-2"><Label>Reference</Label><Input value={reference} onChange={(e) => setReference(e.target.value)} /></div>
              <div className="space-y-2">
                <div className="flex items-center justify-between"><Label>Lines</Label><Button type="button" variant="outline" size="sm" onClick={addLine}>+ Add Line</Button></div>
                <div className="space-y-2">
                  {lines.map((line, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Select value={line.accountId} onValueChange={(v) => updateLine(idx, "accountId", v)}>
                        <SelectTrigger className="w-[200px]"><SelectValue placeholder="Account" /></SelectTrigger>
                        <SelectContent>{accounts.map((a: any) => <SelectItem key={a.id} value={a.id}>{a.code} - {a.name}</SelectItem>)}</SelectContent>
                      </Select>
                      <Input type="number" className="w-24" placeholder="Debit" value={line.debit || ""} onChange={(e) => updateLine(idx, "debit", parseFloat(e.target.value) || 0)} />
                      <Input type="number" className="w-24" placeholder="Credit" value={line.credit || ""} onChange={(e) => updateLine(idx, "credit", parseFloat(e.target.value) || 0)} />
                      <Input className="flex-1" placeholder="Desc" value={line.description} onChange={(e) => updateLine(idx, "description", e.target.value)} />
                      {lines.length > 1 && <Button type="button" variant="ghost" size="icon" onClick={() => removeLine(idx)}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                    </div>
                  ))}
                </div>
                <div className="flex justify-end gap-4 text-sm font-medium">
                  <span>Total Debit: {formatCurrency(totalDebit)}</span>
                  <span>Total Credit: {formatCurrency(totalCredit)}</span>
                  <Badge variant={isBalanced ? "success" : "destructive"}>{isBalanced ? "Balanced" : "Unbalanced"}</Badge>
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={!isBalanced || lines.length < 2}>Post Entry</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : entries.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No journal entries yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Entry #</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Lines</TableHead>
                  <TableHead>Total Debit</TableHead>
                  <TableHead>Total Credit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entries.map((e: any) => {
                  const td = e.lines?.reduce((s: number, l: any) => s + l.debit, 0) || 0;
                  const tc = e.lines?.reduce((s: number, l: any) => s + l.credit, 0) || 0;
                  return (
                    <TableRow key={e.id}>
                      <TableCell className="font-mono text-xs font-medium">{e.entryNumber}</TableCell>
                      <TableCell className="text-sm">{formatDate(e.date)}</TableCell>
                      <TableCell className="max-w-[250px] truncate">{e.description}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">{e.reference || "-"}</TableCell>
                      <TableCell><Badge variant="secondary">{e.lines?.length || 0}</Badge></TableCell>
                      <TableCell>{formatCurrency(td)}</TableCell>
                      <TableCell>{formatCurrency(tc)}</TableCell>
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
