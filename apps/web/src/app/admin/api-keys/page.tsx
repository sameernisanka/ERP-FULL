"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Key, Copy, Check } from "lucide-react";

export default function ApiKeysPage() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [module, setModule] = useState("CRM");
  const [generatedKey, setGeneratedKey] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const generateKey = async () => {
    const res = await fetch("/api/admin/api-keys", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, module }),
    });
    const d = await res.json();
    if (d.success) {
      setGeneratedKey(d.data.key);
      toast({ title: "API Key generated" });
    } else {
      toast({ title: "Error", description: d.error, variant: "destructive" });
    }
  };

  const copyKey = () => {
    navigator.clipboard.writeText(generatedKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">API Keys</h2>
          <p className="text-muted-foreground">Manage API integrations</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Key className="mr-2 h-4 w-4" /> Generate Key</Button></DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader><DialogTitle>Generate API Key</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2"><Label>Key Name</Label><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Integration name" /></div>
              <div className="space-y-2">
                <Label>Module</Label>
                <Select value={module} onValueChange={setModule}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["CRM", "HRMS", "INVENTORY", "ACCOUNTING", "POS"].map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={generateKey} className="w-full">Generate</Button>
              {generatedKey && (
                <div className="space-y-2 p-3 rounded-lg border bg-muted">
                  <p className="text-xs font-medium">Your API Key:</p>
                  <code className="block text-xs break-all font-mono bg-background p-2 rounded border">{generatedKey}</code>
                  <Button variant="outline" className="w-full" onClick={copyKey}>
                    {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                    {copied ? "Copied!" : "Copy Key"}
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">Your API Keys</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">Generate your first API key to get started.</p>
        </CardContent>
      </Card>
    </div>
  );
}
