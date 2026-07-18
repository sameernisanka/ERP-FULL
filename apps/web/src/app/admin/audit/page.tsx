"use client";
import { useState, useEffect, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatDateTime } from "@/lib/utils";

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = useCallback(async () => {
    try { const r = await fetch("/api/admin/audit?limit=100"); const d = await r.json(); if (d.success) setLogs(d.data); } catch {} finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const actionColor = (action: string) => {
    switch (action) {
      case "LOGIN": return "bg-blue-100 text-blue-700";
      case "CREATE": return "bg-green-100 text-green-700";
      case "UPDATE": return "bg-amber-100 text-amber-700";
      case "DELETE": return "bg-red-100 text-red-700";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Audit Logs</h2>
        <p className="text-muted-foreground">Complete system activity log</p>
      </div>
      <Card>
        <CardContent className="p-0">
          {loading ? (<p className="text-center py-8 text-muted-foreground">Loading...</p>
          ) : logs.length === 0 ? (<p className="text-center py-8 text-muted-foreground">No audit logs.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Action</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Entity ID</TableHead>
                  <TableHead>IP Address</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {logs.map((log: any, i: number) => (
                  <TableRow key={log.id || i}>
                    <TableCell><Badge className={actionColor(log.action)} variant="secondary">{log.action}</Badge></TableCell>
                    <TableCell className="font-medium">{log.entity}</TableCell>
                    <TableCell className="font-mono text-xs">{log.entityId?.substring(0, 12)}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{log.ipAddress || "-"}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{log.createdAt ? formatDateTime(log.createdAt) : "-"}</TableCell>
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
