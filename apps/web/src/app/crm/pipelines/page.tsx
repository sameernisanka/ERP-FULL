"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2, GripVertical } from "lucide-react";

export default function PipelinesPage() {
  const [pipelines, setPipelines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [stages, setStages] = useState([{ name: "", order: 0, color: "#6366f1", probability: 0 }]);
  const { toast } = useToast();

  const fetchPipelines = useCallback(async () => {
    try {
      const res = await fetch("/api/crm/pipelines");
      const data = await res.json();
      if (data.success) setPipelines(data.data);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchPipelines(); }, [fetchPipelines]);

  const addStage = () => setStages([...stages, { name: "", order: stages.length, color: "#6366f1", probability: 0 }]);
  const removeStage = (idx: number) => setStages(stages.filter((_, i) => i !== idx).map((s, i) => ({ ...s, order: i })));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || stages.some((s) => !s.name)) { toast({ title: "Validation Error", description: "Name and all stages are required", variant: "destructive" }); return; }
    const res = await fetch("/api/crm/pipelines", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, stages }) });
    const data = await res.json();
    if (data.success) {
      toast({ title: "Pipeline created", variant: "success" }); setOpen(false); setName(""); setStages([{ name: "", order: 0, color: "#6366f1", probability: 0 }]); fetchPipelines();
    } else { toast({ title: "Error", description: data.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Pipelines</h2>
          <p className="text-muted-foreground">Manage your sales pipelines and stages</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> New Pipeline</Button></DialogTrigger>
          <DialogContent className="sm:max-w-xl">
            <DialogHeader><DialogTitle>Create Pipeline</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label>Pipeline Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sales Pipeline" required /></div>
              <div className="space-y-3">
                <div className="flex items-center justify-between"><Label>Stages</Label><Button type="button" variant="outline" size="sm" onClick={addStage}><Plus className="h-3 w-3 mr-1" /> Add Stage</Button></div>
                {stages.map((stage, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <GripVertical className="h-4 w-4 text-muted-foreground shrink-0" />
                    <Input value={stage.name} onChange={(e) => { const s = [...stages]; s[idx].name = e.target.value; setStages(s); }} placeholder="Stage name" className="flex-1" />
                    <Input type="color" value={stage.color} onChange={(e) => { const s = [...stages]; s[idx].color = e.target.value; setStages(s); }} className="w-12 h-9 p-1" />
                    <Input type="number" min={0} max={100} value={stage.probability} onChange={(e) => { const s = [...stages]; s[idx].probability = parseInt(e.target.value) || 0; setStages(s); }} className="w-20" placeholder="Prob %" />
                    {stages.length > 1 && <Button type="button" variant="ghost" size="icon" onClick={() => removeStage(idx)}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                  </div>
                ))}
              </div>
              <Button type="submit" className="w-full">Create Pipeline</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {loading ? (<p className="text-muted-foreground col-span-full text-center py-8">Loading pipelines...</p>
        ) : pipelines.length === 0 ? (<p className="text-muted-foreground col-span-full text-center py-8">No pipelines yet.</p>
        ) : pipelines.map((pipeline) => (
          <Card key={pipeline.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{pipeline.name}</CardTitle>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{pipeline._count?.deals || 0} deals</Badge>
                  {pipeline.isDefault && <Badge variant="success">Default</Badge>}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {pipeline.stages?.map((stage: any) => (
                  <div key={stage.id} className="flex items-center justify-between p-2 rounded-md border text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stage.color }} />
                      <span>{stage.name}</span>
                    </div>
                    <span className="text-muted-foreground">{stage.probability}%</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
