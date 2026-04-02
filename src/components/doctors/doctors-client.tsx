"use client";

import { useState } from "react";
import { Plus, Search, Stethoscope, Star, Edit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AddDoctorDialog } from "./add-doctor-dialog";
import { formatCurrency } from "@/lib/utils";
import type { Doctor, User, Department } from "@prisma/client";

type DoctorFull = Doctor & {
  user: Pick<User, "name" | "email" | "image">;
  department: Pick<Department, "name" | "type">;
  _count: { appointments: number };
};

interface DoctorsClientProps {
  initialDoctors: DoctorFull[];
  departments: Department[];
}

export function DoctorsClient({ initialDoctors, departments }: DoctorsClientProps) {
  const [doctors, setDoctors] = useState(initialDoctors);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

  const filtered = doctors.filter(
    (d) =>
      d.user.name?.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization.toLowerCase().includes(search.toLowerCase()) ||
      d.department.name.toLowerCase().includes(search.toLowerCase()) ||
      d.employeeId.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdded = (doc: DoctorFull) => setDoctors((prev) => [doc, ...prev]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Doctors</h1>
          <p className="text-sm text-slate-500 mt-1">{doctors.length} doctors on staff</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> Add Doctor
        </Button>
      </div>

      {/* Department breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: doctors.length, color: "text-slate-700" },
          { label: "Available", value: doctors.filter((d) => d.isAvailable).length, color: "text-green-600" },
          { label: "On Leave", value: doctors.filter((d) => !d.isAvailable).length, color: "text-orange-600" },
          { label: "Departments", value: departments.length, color: "text-cyan-600" },
        ].map((s) => (
          <Card key={s.label} className="text-center">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input
              placeholder="Search by name, specialization..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Doctor</TableHead>
                <TableHead>Employee ID</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Specialization</TableHead>
                <TableHead>Experience</TableHead>
                <TableHead>Consultation Fee</TableHead>
                <TableHead>Appointments</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-500">
                    No doctors found
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((doctor) => (
                  <TableRow key={doctor.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-green-100 flex items-center justify-center">
                          <Stethoscope className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">Dr. {doctor.user.name}</p>
                          <p className="text-xs text-slate-500">{doctor.user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="font-mono text-sm">{doctor.employeeId}</span>
                    </TableCell>
                    <TableCell className="text-sm">{doctor.department.name}</TableCell>
                    <TableCell className="text-sm">{doctor.specialization}</TableCell>
                    <TableCell className="text-sm">
                      {doctor.experience ? `${doctor.experience} yrs` : "—"}
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                      {formatCurrency(doctor.consultationFee)}
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-1 text-sm">
                        <Star className="h-3 w-3 text-amber-400" />
                        {doctor._count.appointments}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={doctor.isAvailable ? "success" : "warning"}>
                        {doctor.isAvailable ? "Available" : "On Leave"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AddDoctorDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        departments={departments}
        onDoctorAdded={handleAdded}
      />
    </div>
  );
}
