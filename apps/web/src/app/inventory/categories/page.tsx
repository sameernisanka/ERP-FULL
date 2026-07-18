"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/use-toast";
import { Plus, FolderTree, Trash2 } from "lucide-react";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("#6366f1");
  const { toast } = useToast();

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/inventory/categories");
      const data = await res.json();
      if (data.success) setCategories(data.data);
    } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchCategories(); }, [fetchCategories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) { toast({ title: "Name is required", variant: "destructive" }); return; }
    const res = await fetch("/api/inventory/categories", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, color }),
    });
    const data = await res.json();
    if (data.success) {
      toast({ title: "Category created", variant: "success" }); setOpen(false);
      setName(""); setDescription(""); setColor("#6366f1"); fetchCategories();
    } else { toast({ title: "Error", description: data.error, variant: "destructive" }); }
  };

  const deleteCategory = async (id: string) => {
    const res = await fetch(`/api/inventory/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (data.success) { toast({ title: "Category deleted", variant: "success" }); fetchCategories(); }
    else { toast({ title: "Error", description: data.error, variant: "destructive" }); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Categories</h2>
          <p className="text-muted-foreground">Organize your products into categories</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" /> Add Category</Button></DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader><DialogTitle>Add Category</DialogTitle></DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2"><Label>Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
              <div className="space-y-2"><Label>Description</Label><Input value={description} onChange={(e) => setDescription(e.target.value)} /></div>
              <div className="space-y-2"><Label>Color</Label><Input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="h-10 p-1" /></div>
              <Button type="submit" className="w-full">Save Category</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? (<p className="text-muted-foreground col-span-full text-center py-8">Loading categories...</p>
        ) : categories.length === 0 ? (<p className="text-muted-foreground col-span-full text-center py-8">No categories yet.</p>
        ) : categories.map((cat: any) => (
          <Card key={cat.id}>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 rounded-full" style={{ backgroundColor: cat.color }} />
                  <CardTitle className="text-base">{cat.name}</CardTitle>
                </div>
                <Button variant="ghost" size="icon" onClick={() => deleteCategory(cat.id)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
              </div>
            </CardHeader>
            <CardContent>
              {cat.description && <p className="text-sm text-muted-foreground mb-2">{cat.description}</p>}
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{cat._count?.products || 0} products</Badge>
                {cat.children?.length > 0 && <Badge variant="outline">{cat.children.length} sub-categories</Badge>}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
