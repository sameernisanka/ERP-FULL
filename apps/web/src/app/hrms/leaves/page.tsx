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
import { Plus, Calendar, CheckCircle, XCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";
import { leaveSchema, LEAVE_STATUSES, type LeaveInput } from "@erp/shared";

const statusColors: Record<string, "warning" | "success" | "destructive" | "secondary"> = {
  PENDING: "warning", APPROVED: "success", REJECTED: "destructive", CANCELLED: "secondary",
};

export default function LeavesPage() {
  const [leaves, setLeaves] = useState<any[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [open, setOpen] = useState(false);
  const [typeOpen, setTypeOpen] = useState(false);
  const [form, setForm] = useState<LeaveInput>({ employeeId: "", leaveTypeId: "", startDate: "", endDate: "", reason: "", status: "PENDING" });
  const [typeForm, setTypeForm] = useState({ name: "", daysAllowed: 10, color: "#6366f1", isPaid: true });
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (statusFilter) params.set("status", statusFilter);
      const [lRes, eRes, tRes] = await Promise.all([fetch(`/api/hrms/leaves?${params}`), fetch("/api/hrms/employees?limit=200"), fetch("/api/hrms/leave-types")]);
      const ld = await lRes.json(); const ed = await eRes.json(); const td = await tRes.json();
      if (ld.success) setLeaves(ld.data);
      if (ed.success) setEmployees(ed.data);
      if (td.success) setLeaveTypes(td.data);
    } catch {} finally { setLoading(false); }
  }, [statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = leaveSchema.safeParse(form);
    if (!parsed.success) { toast({ title: "Validation Error", variant: "destructive" }); return; }
    const res = await fetch("/api/hrms/leaves", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const d = await res.json();
    if (d.success) { toast({ title: "Leave requested", variant: "success" }); setOpen(false); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/hrms/leaves/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status, approvedBy: "Admin" }) });
    const d = await res.json();
    if (d.success) { toast({ title: `Leave ${status.toLowerCase()}`, variant: "success" }); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const createLeaveType = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/hrms/leave-types", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(typeForm) });
    const d = await res.json();
    if (d.success) { toast({ title: "Leave type created", variant: "success" }); setTypeOpen(false); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Leave Management</h2>
          <p className="text-muted-foreground">Manage employee leave requests</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={typeOpen} onOpenChange={setTypeOpen}>
            <DialogTrigger asChild><Button variant="outline">+ Leave Type</Button></DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Add Leave Type</DialogTitle></DialogHeader>
              <form onSubmit={createLeaveType} className="space-y-4">
                <div className="space-y-2"><Label>Name</Label><Input value={typeForm.name} onChange={(e) => setTypeForm({ ...typeForm, name: e.target.value })} required placeholder="e.g. Annual Leave" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Days Allowed</Label><Input type="number" value={typeForm.daysAllowed} onChange={(e) => setTypeForm({ ...typeForm, daysAllowed: parseInt(e.target.value) || 0 })} /></div>
                  <div className="space-y-2"><Label>Color</Label><Input type="color" value={typeForm.color} onChange={(e) => setTypeForm({ ...typeForm, color: e.target.value })} className="h-10 p-1" /></div>
                </div>
                <Button type="submit" className="w-full">Save</Button>
              </form>
            </DialogContent>
          </Dialog>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Request Leave</Button></DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader><DialogTitle>Request Leave</DialogTitle></DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2"><Label>Employee</Label>
                  <Select value={form.employeeId} onValueChange={(v) => setForm({ ...form, employeeId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{employees.map((e: any) => <SelectItem key={e.id} value={e.id}>{e.firstName} {e.lastName}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Leave Type</Label>
                  <Select value={form.leaveTypeId} onValueChange={(v) => setForm({ ...form, leaveTypeId: v })}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent>{leaveTypes.map((t: any) => <SelectItem key={t.id} value={t.id}>{t.name} ({t.daysAllowed} days)</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Start Date</Label><Input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required /></div>
                  <div className="space-y-2"><Label>End Date</Label><Input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required /></div>
                </div>
                <div className="space-y-2"><Label>Reason</Label><Input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></div>
                <Button type="submit" className="w-full">Submit Request</Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {leaveTypes.map((t: any) => (
          <Badge key={t.id} style={{ backgroundColor: t.color }} className="text-white">{t.name}: {t.daysAllowed} days</Badge>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-3">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px] h-9"><SelectValue placeholder="All Status" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Status</SelectItem>
              {LEAVE_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : leaves.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No leave requests yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Employee</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Period</TableHead>
                  <TableHead>Days</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leaves.map((l: any) => {
                  const days = Math.ceil((new Date(l.endDate).getTime() - new Date(l.startDate).getTime()) / (1000 * 60 * 60 * 24)) + 1;
                  return (
                    <TableRow key={l.id}>
                      <TableCell className="font-medium">{l.employee?.firstName} {l.employee?.lastName}</TableCell>
                      <TableCell><Badge style={{ backgroundColor: l.leaveType?.color }} className="text-white">{l.leaveType?.name}</Badge></TableCell>
                      <TableCell className="text-sm">{formatDate(l.startDate)} - {formatDate(l.endDate)}</TableCell>
                      <TableCell className="font-bold">{days}d</TableCell>
                      <TableCell><Badge variant={statusColors[l.status] || "default"}>{l.status}</Badge></TableCell>
                      <TableCell className="max-w-[150px] truncate text-muted-foreground">{l.reason || "-"}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {l.status === "PENDING" && (
                            <>
                              <Button variant="ghost" size="icon" onClick={() => updateStatus(l.id, "APPROVED")}><CheckCircle className="h-4 w-4 text-green-500" /></Button>
                              <Button variant="ghost" size="icon" onClick={() => updateStatus(l.id, "REJECTED")}><XCircle className="h-4 w-4 text-red-500" /></Button>
                            </>
                          )}
                        </div>
                      </TableCell>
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
