"use client";

import { useState } from "react";
import { Plus, Search, UserCircle2, Phone, Droplets, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { AddPatientDialog } from "./add-patient-dialog";
import { formatDate } from "@/lib/utils";
import type { Patient, User } from "@prisma/client";

type PatientWithUser = Patient & { user: Pick<User, "name" | "email"> };

interface PatientsClientProps {
  initialPatients: PatientWithUser[];
}

export function PatientsClient({ initialPatients }: PatientsClientProps) {
  const [patients, setPatients] = useState(initialPatients);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = patients.filter(
    (p) =>
      p.user.name?.toLowerCase().includes(search.toLowerCase()) ||
      p.patientId.toLowerCase().includes(search.toLowerCase()) ||
      p.phone?.toLowerCase().includes(search.toLowerCase())
  );

  const handlePatientAdded = (newPatient: PatientWithUser) => {
    setPatients((prev) => [newPatient, ...prev]);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this patient?")) return;
    const res = await fetch(`/api/patients/${id}`, { method: "DELETE" });
    if (res.ok) {
      setPatients((prev) => prev.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Patients</h1>
          <p className="text-sm text-slate-500 mt-1">{patients.length} total patients registered</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Add Patient
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: patients.length, color: "text-slate-700" },
          { label: "Male", value: patients.filter((p) => p.gender === "MALE").length, color: "text-blue-600" },
          { label: "Female", value: patients.filter((p) => p.gender === "FEMALE").length, color: "text-pink-600" },
          { label: "Other", value: patients.filter((p) => p.gender === "OTHER").length, color: "text-purple-600" },
        ].map((s) => (
          <Card key={s.label} className="text-center">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table card */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search by name, ID or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Patient ID</TableHead>
                <TableHead>Gender</TableHead>
                <TableHead>Blood Group</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Registered</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-12 text-slate-500">
                    No patients found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((patient) => (
                  <TableRow key={patient.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-cyan-100 flex items-center justify-center">
                          <UserCircle2 className="h-5 w-5 text-cyan-600" />
                        </div>
                        <div>
                          <p className="font-medium text-slate-900">{patient.user.name}</p>
                          <p className="text-xs text-slate-500">{patient.user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">{patient.patientId}</span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          patient.gender === "MALE"
                            ? "info"
                            : patient.gender === "FEMALE"
                            ? "secondary"
                            : "outline"
                        }
                      >
                        {patient.gender}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {patient.bloodGroup ? (
                        <span className="flex items-center gap-1 text-sm">
                          <Droplets className="h-3 w-3 text-red-500" />
                          {patient.bloodGroup}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-sm">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {patient.phone ? (
                        <span className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3 text-slate-400" />
                          {patient.phone}
                        </span>
                      ) : (
                        <span className="text-slate-400 text-sm">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm text-slate-500">
                      {formatDate(patient.createdAt)}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-red-500 hover:text-red-700 hover:bg-red-50"
                          onClick={() => handleDelete(patient.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddPatientDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onPatientAdded={handlePatientAdded}
      />
    </div>
  );
}
