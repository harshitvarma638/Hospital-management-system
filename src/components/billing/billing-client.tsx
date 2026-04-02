"use client";

import { useState } from "react";
import { Plus, Search, Receipt, CheckCircle, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreateBillDialog } from "./create-bill-dialog";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { Bill, BillItem, Patient, User } from "@prisma/client";

type BillFull = Bill & {
  patient: Patient & { user: Pick<User, "name" | "email"> };
  items: BillItem[];
};
type PatientWithUser = Patient & { user: Pick<User, "name"> };

interface BillingClientProps {
  initialBills: BillFull[];
  patients: PatientWithUser[];
}

const statusBadge = (status: string) => {
  const map: Record<string, "success" | "warning" | "destructive" | "secondary"> = {
    PAID: "success", PENDING: "warning", PARTIALLY_PAID: "secondary", CANCELLED: "destructive",
  };
  return map[status] ?? "secondary";
};

const StatusIcon = ({ status }: { status: string }) => {
  if (status === "PAID") return <CheckCircle className="h-4 w-4 text-green-500" />;
  if (status === "CANCELLED") return <XCircle className="h-4 w-4 text-red-500" />;
  return <Clock className="h-4 w-4 text-orange-500" />;
};

export function BillingClient({ initialBills, patients }: BillingClientProps) {
  const [bills, setBills] = useState(initialBills);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = bills.filter((b) => {
    const matchSearch =
      b.patient.user.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.billNumber.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || b.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAdded = (bill: BillFull) => setBills((prev) => [bill, ...prev]);

  const handleMarkPaid = async (id: string) => {
    const res = await fetch(`/api/billing/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "PAID" }),
    });
    if (res.ok) {
      const updated = await res.json();
      setBills((prev) => prev.map((b) => (b.id === id ? updated : b)));
    }
  };

  const totalRevenue = bills.filter((b) => b.status === "PAID").reduce((s, b) => s + b.totalAmount, 0);
  const pendingAmount = bills.filter((b) => b.status === "PENDING").reduce((s, b) => s + b.totalAmount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Billing</h1>
          <p className="text-sm text-slate-500 mt-1">{bills.length} total bills</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Create Bill
        </Button>
      </div>

      {/* Revenue cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total Revenue", value: formatCurrency(totalRevenue), color: "text-green-600", bg: "bg-green-50" },
          { label: "Pending", value: formatCurrency(pendingAmount), color: "text-orange-600", bg: "bg-orange-50" },
          { label: "Paid Bills", value: bills.filter((b) => b.status === "PAID").length, color: "text-slate-700", bg: "bg-slate-50" },
          { label: "Unpaid Bills", value: bills.filter((b) => b.status === "PENDING").length, color: "text-red-600", bg: "bg-red-50" },
        ].map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5">
              <div className={`inline-flex p-2 rounded-lg ${s.bg} mb-2`}>
                <Receipt className={`h-4 w-4 ${s.color}`} />
              </div>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search patient or bill number..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ALL">All Status</SelectItem>
                <SelectItem value="PENDING">Pending</SelectItem>
                <SelectItem value="PAID">Paid</SelectItem>
                <SelectItem value="PARTIALLY_PAID">Partially Paid</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Bill #</TableHead>
                <TableHead>Patient</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Total</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-12 text-slate-500">No bills found</TableCell>
                </TableRow>
              ) : (
                filtered.map((bill) => (
                  <TableRow key={bill.id}>
                    <TableCell>
                      <span className="font-mono text-sm font-medium">{bill.billNumber}</span>
                    </TableCell>
                    <TableCell>
                      <div>
                        <p className="font-medium text-sm">{bill.patient.user.name}</p>
                        <p className="text-xs text-slate-500">{bill.patient.user.email}</p>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{bill.items.length} items</TableCell>
                    <TableCell className="text-sm">{formatCurrency(bill.amount)}</TableCell>
                    <TableCell className="font-semibold">{formatCurrency(bill.totalAmount)}</TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {bill.dueDate ? formatDate(bill.dueDate) : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <StatusIcon status={bill.status} />
                        <Badge variant={statusBadge(bill.status)}>
                          {bill.status.replace("_", " ")}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {bill.status === "PENDING" && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-green-600 border-green-200 hover:bg-green-50"
                          onClick={() => handleMarkPaid(bill.id)}
                        >
                          Mark Paid
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <CreateBillDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        patients={patients}
        onBillCreated={handleAdded}
      />
    </div>
  );
}
