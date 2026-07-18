"use client";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/components/ui/use-toast";
import { Bot, Cpu, Zap, Sparkles, Shield, Play } from "lucide-react";
import { FREE_AI_MODELS, PAID_AI_MODELS } from "@erp/shared";

export default function AdminAiPage() {
  const { toast } = useToast();
  const [testPrompt, setTestPrompt] = useState("");
  const [testResult, setTestResult] = useState("");
  const [testLoading, setTestLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState("");
  const [apiKeys, setApiKeys] = useState<Record<string, string>>({});

  const loadApiKey = (modelId: string) => apiKeys[modelId] || "";

  const testModel = async () => {
    if (!selectedModel || !testPrompt) { toast({ title: "Select a model and enter a prompt", variant: "destructive" }); return; }
    setTestLoading(true);
    try {
      const res = await fetch("/api/ai/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ modelId: selectedModel, prompt: testPrompt }),
      });
      const data = await res.json();
      setTestResult(data.data?.result || data.error || "No response");
      if (data.success) toast({ title: "AI Response received", variant: "success" });
    } catch { setTestResult("Error executing AI task"); }
    setTestLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-xl bg-purple-100"><Bot className="h-6 w-6 text-purple-600" /></div>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">AI Model Management</h2>
          <p className="text-muted-foreground">Configure and manage AI models for automation</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Zap className="h-5 w-5 text-green-500" /> Free AI Models</CardTitle>
          <CardDescription>7 free models available. Add API keys to enable.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {FREE_AI_MODELS.map((model: any) => (
              <div key={model.id} className="flex items-center gap-3 p-3 rounded-lg border">
                <Cpu className="h-5 w-5 text-blue-500 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{model.name}</span>
                    <Badge variant="secondary" className="text-xs">{model.provider}</Badge>
                    <Badge variant="success" className="text-xs">Free</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Model ID: {model.id}</p>
                </div>
                <Input
                  className="w-64 h-8 text-xs"
                  placeholder={`${model.provider.toUpperCase()} API Key`}
                  type="password"
                  value={loadApiKey(model.id)}
                  onChange={(e) => setApiKeys({ ...apiKeys, [model.id]: e.target.value })}
                />
                <Button
                  variant="outline" size="sm"
                  onClick={() => { setSelectedModel(model.id); toast({ title: `Selected ${model.name}` }); }}
                >
                  Select
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-yellow-500" /> Paid AI Models (Pro)</CardTitle>
          <CardDescription>8 premium models. Add your Pro API keys to enable.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {PAID_AI_MODELS.map((model: any) => (
              <div key={model.id} className="flex items-center gap-3 p-3 rounded-lg border border-yellow-200 bg-yellow-50/30">
                <Shield className="h-5 w-5 text-yellow-600 shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{model.name}</span>
                    <Badge variant="secondary" className="text-xs">{model.provider}</Badge>
                    <Badge className="text-xs bg-yellow-200 text-yellow-800 hover:bg-yellow-300">Pro</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">Model ID: {model.id}</p>
                </div>
                <Input
                  className="w-64 h-8 text-xs"
                  placeholder="Pro API Key"
                  type="password"
                  value={loadApiKey(model.id)}
                  onChange={(e) => setApiKeys({ ...apiKeys, [model.id]: e.target.value })}
                />
                <Button
                  variant="outline" size="sm"
                  onClick={() => { setSelectedModel(model.id); toast({ title: `Selected ${model.name}` }); }}
                >
                  Select
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Play className="h-5 w-5" /> Test AI Model</CardTitle>
          <CardDescription>Selected model: {selectedModel || "None"} — Enter a prompt to test</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Prompt</Label>
            <Input value={testPrompt} onChange={(e) => setTestPrompt(e.target.value)} placeholder="Enter your prompt here..." />
          </div>
          <Button onClick={testModel} disabled={testLoading || !selectedModel}>
            {testLoading ? "Processing..." : "Execute"}
          </Button>
          {testResult && (
            <div className="p-4 rounded-lg bg-muted">
              <p className="text-sm font-medium mb-1">Result:</p>
              <p className="text-sm text-muted-foreground whitespace-pre-wrap">{testResult}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
