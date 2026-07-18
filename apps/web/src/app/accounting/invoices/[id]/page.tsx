"use client";
import { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Printer, Building2 } from "lucide-react";

export default function InvoiceDetailPage() {
  const { id } = useParams();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchInvoice = useCallback(async () => {
    try { const r = await fetch(`/api/accounting/invoices/${id}`); const d = await r.json(); if (d.success) setInvoice(d.data); } catch {} finally { setLoading(false); }
  }, [id]);

  useEffect(() => { fetchInvoice(); }, [fetchInvoice]);

  const statusVariant = (s: string) => {
    switch (s) {
      case "PAID": return "success" as const;
      case "SENT": return "default" as const;
      case "OVERDUE": return "destructive" as const;
      default: return "secondary" as const;
    }
  };

  if (loading) return <div className="text-center py-12 text-muted-foreground">Loading invoice...</div>;
  if (!invoice) return <div className="text-center py-12 text-muted-foreground">Invoice not found.</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Invoice {invoice.invoiceNumber}</h2>
          <p className="text-muted-foreground">View and print invoice details</p>
        </div>
        <Button onClick={() => window.print()}>
          <Printer className="mr-2 h-4 w-4" /> Print Invoice
        </Button>
      </div>

      <Card id="invoice-print">
        <CardContent className="p-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-primary/10">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div>
                <h1 className="text-xl font-bold">ERP System</h1>
                <p className="text-sm text-muted-foreground">Developed by Sameer Nisanka</p>
              </div>
            </div>
            <div className="text-right">
              <h2 className="text-2xl font-bold">INVOICE</h2>
              <p className="text-sm text-muted-foreground">{invoice.invoiceNumber}</p>
            </div>
          </div>

          {/* Status & Dates */}
          <div className="flex items-center justify-between mb-6">
            <Badge variant={statusVariant(invoice.status)} className="text-sm px-3 py-1">{invoice.status}</Badge>
            <div className="text-sm text-muted-foreground space-y-1">
              <p>Date: {invoice.date ? formatDate(invoice.date) : "-"}</p>
              <p>Due: {invoice.dueDate ? formatDate(invoice.dueDate) : "-"}</p>
            </div>
          </div>

          {/* Customer */}
          <div className="mb-6 p-4 rounded-lg bg-muted/50">
            <p className="text-sm font-semibold mb-1">Bill To:</p>
            <p className="text-sm">{invoice.customerName}</p>
            <p className="text-sm text-muted-foreground">{invoice.customerEmail}</p>
            {invoice.customerAddress && <p className="text-sm text-muted-foreground">{invoice.customerAddress}</p>}
          </div>

          {/* Line Items */}
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Description</TableHead>
                <TableHead className="text-right">Qty</TableHead>
                <TableHead className="text-right">Unit Price</TableHead>
                <TableHead className="text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoice.lines?.map((line: any, i: number) => (
                <TableRow key={i}>
                  <TableCell>{line.description}</TableCell>
                  <TableCell className="text-right">{line.quantity}</TableCell>
                  <TableCell className="text-right">{formatCurrency(line.unitPrice)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(line.amount)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* Totals */}
          <div className="flex justify-end mt-6">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCurrency(invoice.subtotal)}</span></div>
              <div className="flex justify-between"><span>Tax ({invoice.taxRate}%)</span><span>{formatCurrency(invoice.taxAmount)}</span></div>
              <div className="flex justify-between text-lg font-bold border-t pt-2"><span>Total</span><span>{formatCurrency(invoice.total)}</span></div>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 pt-4 border-t text-center text-xs text-muted-foreground">
            <p>Thank you for your business!</p>
            <p className="mt-1">Developed by Sameer Nisanka &copy; 2026. All rights reserved.</p>
          </div>
        </CardContent>
      </Card>

      <style jsx global>{`
        @media print {
          body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          @page { margin: 1cm; }
        }
      `}</style>
    </div>
  );
}
