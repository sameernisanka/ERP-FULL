"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Building2, Trash2 } from "lucide-react";

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#6366f1");
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try { const r = await fetch("/api/hrms/departments"); const d = await r.json(); if (d.success) setDepartments(d.data); } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) { toast({ title: "Name required", variant: "destructive" }); return; }
    const res = await fetch("/api/hrms/departments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, description, color }) });
    const d = await res.json();
    if (d.success) { toast({ title: "Department created", variant: "success" }); setOpen(false); setName(""); setDescription(""); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const deleteDept = async (id: string) => {
    const res = await fetch(`/api/hrms/departments/${id}`, { method: "DELETE" });
    const d = await res.json();
    if (d.success) { toast({ title: "Deleted", variant: "success" }); fetchData(); }
    else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Departments</h2>
          <p className="text-muted-foreground">Organize your company structure</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Department</Button></DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Add Department</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
              <div className="space-y-2"><Label>Description</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
              <div className="space-y-2"><Label>Color</Label><Input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 p-1" /></div>
              <Button type="submit" className="w-full">Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (<p className="col-span-full text-center py-8 text-muted-foreground">Loading...</p>
        ) : departments.length === 0 ? (<p className="col-span-full text-center py-8 text-muted-foreground">No departments yet.</p>
        ) : departments.map((d: any) => (
          <Card key={d.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: d.color }} />
                  <CardTitle className="text-base">{d.name}</CardTitle>
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteDept(d.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </CardHeader>
            <CardContent>
              {d.description && <p className="text-sm text-muted-foreground mb-2">{d.description}</p>}
              <Badge variant="secondary">{d._count?.employees || 0} employees</Badge>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
