"use client";
import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export default function PosOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sessionFilter, setSessionFilter] = useState("");

  const fetchData = useCallback(async () => {
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (sessionFilter) params.set("sessionId", sessionFilter);
      const [oRes, sRes] = await Promise.all([fetch(`/api/pos/orders?${params}`), fetch("/api/pos/sessions")]);
      const od = await oRes.json(); const sd = await sRes.json();
      if (od.success) setOrders(od.data);
      if (sd.success) setSessions(sd.data);
    } catch {} finally { setLoading(false); }
  }, [sessionFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">POS Orders</h2>
          <p className="text-muted-foreground">View all point-of-sale transactions</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="p-4 border-b">
            <Select value={sessionFilter} onValueChange={setSessionFilter}>
              <SelectTrigger className="w-[200px]"><SelectValue placeholder="All Sessions" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Sessions</SelectItem>
                {sessions.map((s: any) => <SelectItem key={s.id} value={s.id}>{s.sessionNumber} ({s.status})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : orders.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No orders.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order #</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Method</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((o: any) => (
                  <TableRow key={o.id}>
                    <TableCell className="font-mono text-xs font-medium">{o.orderNumber}</TableCell>
                    <TableCell className="text-xs">{o.session?.sessionNumber}</TableCell>
                    <TableCell>{o.customerName || "Walk-in"}</TableCell>
                    <TableCell><Badge variant="secondary">{o.items?.length || 0}</Badge></TableCell>
                    <TableCell className="font-bold">{formatCurrency(o.total)}</TableCell>
                    <TableCell>{o.method.replace("_", " ")}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{formatDateTime(o.createdAt)}</TableCell>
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
