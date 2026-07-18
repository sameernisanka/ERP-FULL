"use client";
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, DollarSign, Smartphone, Receipt, X, Search } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { POS_PAYMENT_METHODS, posOrderSchema } from "@erp/shared";

export default function PosTerminalPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [sessionId, setSessionId] = useState("");
  const [cart, setCart] = useState<{ name: string; quantity: number; unitPrice: number; productId?: string }[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [taxRate, setTaxRate] = useState(0);
  const [discount, setDiscount] = useState(0);
  const [method, setMethod] = useState("CASH");
  const [search, setSearch] = useState("");
  const [processing, setProcessing] = useState(false);
  const [lastOrder, setLastOrder] = useState<any>(null);
  const { toast } = useToast();

  const fetchData = useCallback(async () => {
    try {
      const [pRes, sRes] = await Promise.all([fetch("/api/inventory/products?limit=200"), fetch("/api/pos/sessions")]);
      const pd = await pRes.json(); const sd = await sRes.json();
      if (pd.success) setProducts(pd.data);
      if (sd.success) setSessions(sd.data.filter((s: any) => s.status === "OPEN"));
    } catch {} finally {}
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const addToCart = (product: any) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) return prev.map((i) => i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { name: product.name, quantity: 1, unitPrice: product.price, productId: product.id }];
    });
  };

  const updateCartQty = (idx: number, delta: number) => {
    setCart((prev) => prev.map((item, i) => i === idx ? { ...item, quantity: Math.max(1, item.quantity + delta) } : item));
  };

  const removeFromCart = (idx: number) => setCart((prev) => prev.filter((_, i) => i !== idx));

  const subtotal = cart.reduce((s, i) => s + i.quantity * i.unitPrice, 0);
  const taxAmount = subtotal * (taxRate / 100);
  const total = Math.max(0, subtotal + taxAmount - discount);

  const openSession = async () => {
    const res = await fetch("/api/pos/sessions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ openingCash: 0 }) });
    const d = await res.json();
    if (d.success) { toast({ title: "Session opened", variant: "success" }); fetchData(); }
  };

  const submitOrder = async () => {
    if (!sessionId) { toast({ title: "Open a session first", variant: "destructive" }); return; }
    if (cart.length === 0) { toast({ title: "Cart is empty", variant: "destructive" }); return; }

    const parsed = posOrderSchema.safeParse({ sessionId, customerName, customerEmail, taxRate, discount, method, items: cart });
    if (!parsed.success) { toast({ title: "Validation Error", variant: "destructive" }); return; }

    setProcessing(true);
    const res = await fetch("/api/pos/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) });
    const d = await res.json();
    setProcessing(false);

    if (d.success) {
      setLastOrder(d.data);
      setCart([]); setCustomerName(""); setDiscount(0);
      toast({ title: "Order completed!", variant: "success" });
    } else { toast({ title: "Error", description: d.error, variant: "destructive" }); }
  };

  const filteredProducts = products.filter((p: any) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      <div className="lg:col-span-2 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">POS Terminal</h2>
          {sessions.length === 0 ? (
            <Button onClick={openSession}><Plus className="mr-2 h-4 w-4" /> Open Session</Button>
          ) : (
            <Badge variant="success" className="text-sm px-3 py-1">Session Active: {sessions[0]?.sessionNumber}</Badge>
          )}
        </div>

        {sessions.length > 0 && (
          <>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search products by name or SKU..." value={search} onChange={(e) => setSearch(e.target.value)} className="flex-1" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {filteredProducts.slice(0, 20).map((p: any) => (
                <button key={p.id} onClick={() => addToCart(p)} className="p-3 rounded-lg border bg-white hover:border-primary hover:shadow-sm text-left transition-all">
                  <p className="font-medium text-sm truncate">{p.name}</p>
                  <p className="text-lg font-bold text-primary">{formatCurrency(p.price)}</p>
                  <p className="text-xs text-muted-foreground truncate">{p.sku}</p>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="lg:col-span-1">
        <Card className="h-full flex flex-col">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg"><ShoppingCart className="h-5 w-5" /> Cart</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col">
            {sessions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Open a session to start selling</p>
            ) : (
              <>
                <div className="flex-1 space-y-2 overflow-y-auto max-h-[400px] mb-4">
                  {cart.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">Cart is empty</p>
                  ) : cart.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2 rounded-lg border">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{formatCurrency(item.unitPrice)} each</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateCartQty(idx, -1)}><Minus className="h-3 w-3" /></Button>
                        <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => updateCartQty(idx, 1)}><Plus className="h-3 w-3" /></Button>
                      </div>
                      <p className="w-16 text-right text-sm font-medium">{formatCurrency(item.quantity * item.unitPrice)}</p>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => removeFromCart(idx)}><X className="h-3 w-3" /></Button>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 border-t pt-3">
                  <div className="flex items-center gap-2">
                    <Input placeholder="Customer name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="h-8 text-sm" />
                    <Select value={method} onValueChange={setMethod}>
                      <SelectTrigger className="w-[120px] h-8"><SelectValue /></SelectTrigger>
                      <SelectContent>{POS_PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{m.replace("_", " ")}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Input type="number" placeholder="Tax %" value={taxRate || ""} onChange={(e) => setTaxRate(parseFloat(e.target.value) || 0)} className="h-8 w-20" />
                    <Input type="number" placeholder="Discount $" value={discount || ""} onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)} className="h-8 w-24" />
                  </div>
                  <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
                    <div className="flex justify-between"><span>Tax ({taxRate}%)</span><span>{formatCurrency(taxAmount)}</span></div>
                    {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount</span><span>-{formatCurrency(discount)}</span></div>}
                    <div className="flex justify-between text-lg font-bold border-t pt-1"><span>Total</span><span>{formatCurrency(total)}</span></div>
                  </div>
                  <Button className="w-full" size="lg" onClick={submitOrder} disabled={processing || cart.length === 0 || !sessionId}>
                    {processing ? "Processing..." : `Complete Sale`}
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {lastOrder && (
          <Card className="mt-4 border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 text-green-700 font-medium mb-1"><Receipt className="h-4 w-4" /> Order Complete</div>
              <p className="text-xs text-green-600">Order: {lastOrder.orderNumber} — {formatCurrency(lastOrder.total)}</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
