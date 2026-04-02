"use client";

import { useState } from "react";
import { Plus, Search, Calendar, Clock, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { AddAppointmentDialog } from "./add-appointment-dialog";
import { formatDate } from "@/lib/utils";
import type { Appointment, Patient, Doctor, User, Department } from "@prisma/client";

type AppointmentFull = Appointment & {
  patient: Patient & { user: Pick<User, "name" | "email"> };
  doctor: Doctor & { user: Pick<User, "name">; department: Pick<Department, "name"> };
};

type PatientWithUser = Patient & { user: Pick<User, "name"> };
type DoctorWithDetails = Doctor & { user: Pick<User, "name">; department: Pick<Department, "name"> };

interface AppointmentsClientProps {
  initialAppointments: AppointmentFull[];
  patients: PatientWithUser[];
  doctors: DoctorWithDetails[];
}

const STATUS_OPTIONS = ["ALL", "SCHEDULED", "CONFIRMED", "COMPLETED", "CANCELLED", "NO_SHOW"];

const statusBadge = (status: string) => {
  const map: Record<string, "info" | "success" | "secondary" | "destructive" | "warning"> = {
    SCHEDULED: "info",
    CONFIRMED: "success",
    COMPLETED: "secondary",
    CANCELLED: "destructive",
    NO_SHOW: "warning",
  };
  return map[status] ?? "secondary";
};

export function AppointmentsClient({ initialAppointments, patients, doctors }: AppointmentsClientProps) {
  const [appointments, setAppointments] = useState(initialAppointments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = appointments.filter((a) => {
    const matchSearch =
      a.patient.user.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.doctor.user.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.reason?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "ALL" || a.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const handleAdded = (appt: AppointmentFull) => {
    setAppointments((prev) => [appt, ...prev]);
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setAppointments((prev) => prev.map((a) => (a.id === id ? updated : a)));
    }
  };

  const counts = STATUS_OPTIONS.slice(1).reduce(
    (acc, s) => ({ ...acc, [s]: appointments.filter((a) => a.status === s).length }),
    {} as Record<string, number>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Appointments</h1>
          <p className="text-sm text-slate-500 mt-1">{appointments.length} total appointments</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Schedule Appointment
        </Button>
      </div>

      {/* Status mini-cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { label: "Scheduled", key: "SCHEDULED", color: "text-blue-600", bg: "bg-blue-50" },
          { label: "Confirmed", key: "CONFIRMED", color: "text-green-600", bg: "bg-green-50" },
          { label: "Completed", key: "COMPLETED", color: "text-slate-600", bg: "bg-slate-50" },
          { label: "Cancelled", key: "CANCELLED", color: "text-red-600", bg: "bg-red-50" },
          { label: "No Show", key: "NO_SHOW", color: "text-orange-600", bg: "bg-orange-50" },
        ].map((s) => (
          <button
            key={s.key}
            onClick={() => setStatusFilter(statusFilter === s.key ? "ALL" : s.key)}
            className={`rounded-xl border p-3 text-left transition-all ${
              statusFilter === s.key ? "ring-2 ring-cyan-500 border-cyan-300" : "bg-white"
            }`}
          >
            <p className={`text-xl font-bold ${s.color}`}>{counts[s.key] ?? 0}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search patient, doctor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s === "ALL" ? "All Status" : s.replace("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Doctor</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Date & Time</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                    No appointments found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((appt) => (
                  <TableRow key={appt.id}>
                    <TableCell className="font-medium">{appt.patient.user.name}</TableCell>
                    <TableCell>Dr. {appt.doctor.user.name}</TableCell>
                    <TableCell className="text-slate-500 text-sm">{appt.doctor.department.name}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3 text-slate-400" />
                          {formatDate(appt.date)}
                        </span>
                        <span className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock className="h-3 w-3" />
                          {appt.startTime} – {appt.endTime}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600 max-w-[150px] truncate">
                      {appt.reason ?? "—"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusBadge(appt.status)}>
                        {appt.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Select
                        value={appt.status}
                        onValueChange={(v) => handleStatusChange(appt.id, v)}
                      >
                        <SelectTrigger className="h-7 w-32 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SCHEDULED">Scheduled</SelectItem>
                          <SelectItem value="CONFIRMED">Confirmed</SelectItem>
                          <SelectItem value="COMPLETED">Completed</SelectItem>
                          <SelectItem value="CANCELLED">Cancelled</SelectItem>
                          <SelectItem value="NO_SHOW">No Show</SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddAppointmentDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        patients={patients}
        doctors={doctors}
        onAppointmentAdded={handleAdded}
      />
    </div>
  );
}
