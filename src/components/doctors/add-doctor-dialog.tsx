"use client";

import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Department } from "@prisma/client";

interface AddDoctorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  departments: Department[];
  onDoctorAdded: (doctor: any) => void;
}

export function AddDoctorDialog({ open, onOpenChange, departments, onDoctorAdded }: AddDoctorDialogProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "", email: "", departmentId: "", specialization: "",
    phone: "", qualification: "", experience: "", consultationFee: "",
  });

  const set = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.departmentId) { setError("Please select a department."); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/doctors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error ?? "Error adding doctor"); return; }
      onDoctorAdded(data);
      onOpenChange(false);
      setForm({ name: "", email: "", departmentId: "", specialization: "", phone: "", qualification: "", experience: "", consultationFee: "" });
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Doctor</DialogTitle>
          <DialogDescription>Register a new doctor to the hospital staff.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input required value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Dr. Jane Smith" />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input required type="email" value={form.email} onChange={(e) => set("email", e.target.value)} placeholder="jane@hospital.com" />
            </div>
            <div className="space-y-2">
              <Label>Department *</Label>
              <Select value={form.departmentId} onValueChange={(v) => set("departmentId", v)}>
                <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Specialization *</Label>
              <Input required value={form.specialization} onChange={(e) => set("specialization", e.target.value)} placeholder="e.g. Cardiologist" />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+1 (555) 000-0000" />
            </div>
            <div className="space-y-2">
              <Label>Qualification</Label>
              <Input value={form.qualification} onChange={(e) => set("qualification", e.target.value)} placeholder="MBBS, MD, etc." />
            </div>
            <div className="space-y-2">
              <Label>Experience (years)</Label>
              <Input type="number" min="0" value={form.experience} onChange={(e) => set("experience", e.target.value)} placeholder="5" />
            </div>
            <div className="space-y-2">
              <Label>Consultation Fee ($)</Label>
              <Input type="number" min="0" step="0.01" value={form.consultationFee} onChange={(e) => set("consultationFee", e.target.value)} placeholder="150.00" />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>{loading ? "Adding..." : "Add Doctor"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
