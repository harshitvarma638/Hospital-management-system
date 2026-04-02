package com.hospital.hms.common;

import com.hospital.hms.model.Appointment;
import com.hospital.hms.model.Bill;
import com.hospital.hms.model.BillItem;
import com.hospital.hms.model.Department;
import com.hospital.hms.model.Doctor;
import com.hospital.hms.model.MedicalRecord;
import com.hospital.hms.model.Patient;
import com.hospital.hms.model.User;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public final class ResponseMapper {

    private ResponseMapper() {}

    public static Map<String, Object> userMinimal(User user) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("name", user.getName());
        data.put("email", user.getEmail());
        data.put("image", user.getImage());
        return data;
    }

    public static Map<String, Object> patient(Patient p) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", p.getId());
        data.put("patientId", p.getPatientId());
        data.put("dateOfBirth", p.getDateOfBirth());
        data.put("gender", p.getGender());
        data.put("bloodGroup", p.getBloodGroup());
        data.put("phone", p.getPhone());
        data.put("address", p.getAddress());
        data.put("emergencyContact", p.getEmergencyContact());
        data.put("allergies", p.getAllergies());
        data.put("medicalHistory", p.getMedicalHistory());
        data.put("createdAt", p.getCreatedAt());
        data.put("updatedAt", p.getUpdatedAt());
        data.put("user", userMinimal(p.getUser()));
        return data;
    }

    public static Map<String, Object> department(Department d, long doctorCount) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", d.getId());
        data.put("name", d.getName());
        data.put("type", d.getType());
        data.put("description", d.getDescription());
        data.put("createdAt", d.getCreatedAt());
        data.put("_count", Map.of("doctors", doctorCount));
        return data;
    }

    public static Map<String, Object> doctor(Doctor d, long appointmentsCount) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", d.getId());
        data.put("employeeId", d.getEmployeeId());
        data.put("specialization", d.getSpecialization());
        data.put("phone", d.getPhone());
        data.put("qualification", d.getQualification());
        data.put("experience", d.getExperience());
        data.put("consultationFee", d.getConsultationFee());
        data.put("isAvailable", d.getIsAvailable());
        data.put("createdAt", d.getCreatedAt());
        data.put("updatedAt", d.getUpdatedAt());
        data.put("user", userMinimal(d.getUser()));
        data.put("department", Map.of("name", d.getDepartment().getName(), "type", d.getDepartment().getType()));
        data.put("_count", Map.of("appointments", appointmentsCount));
        return data;
    }

    public static Map<String, Object> appointment(Appointment a) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", a.getId());
        data.put("patientId", a.getPatient().getId());
        data.put("doctorId", a.getDoctor().getId());
        data.put("date", a.getDate());
        data.put("startTime", a.getStartTime());
        data.put("endTime", a.getEndTime());
        data.put("status", a.getStatus());
        data.put("reason", a.getReason());
        data.put("notes", a.getNotes());
        data.put("createdAt", a.getCreatedAt());
        data.put("updatedAt", a.getUpdatedAt());

        Map<String, Object> patient = new LinkedHashMap<>();
        patient.put("id", a.getPatient().getId());
        patient.put("patientId", a.getPatient().getPatientId());
        Map<String, Object> patientUser = new LinkedHashMap<>();
        patientUser.put("name", a.getPatient().getUser().getName());
        patientUser.put("email", a.getPatient().getUser().getEmail());
        patient.put("user", patientUser);

        Map<String, Object> doctor = new LinkedHashMap<>();
        doctor.put("id", a.getDoctor().getId());
        doctor.put("employeeId", a.getDoctor().getEmployeeId());
        Map<String, Object> doctorUser = new LinkedHashMap<>();
        doctorUser.put("name", a.getDoctor().getUser().getName());
        doctor.put("user", doctorUser);
        Map<String, Object> doctorDepartment = new LinkedHashMap<>();
        doctorDepartment.put("name", a.getDoctor().getDepartment().getName());
        doctor.put("department", doctorDepartment);

        data.put("patient", patient);
        data.put("doctor", doctor);
        return data;
    }

    public static Map<String, Object> bill(Bill bill, List<BillItem> items) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", bill.getId());
        data.put("billNumber", bill.getBillNumber());
        data.put("patientId", bill.getPatient().getId());
        data.put("appointmentId", bill.getAppointmentId());
        data.put("amount", bill.getAmount());
        data.put("discount", bill.getDiscount());
        data.put("tax", bill.getTax());
        data.put("totalAmount", bill.getTotalAmount());
        data.put("paidAmount", bill.getPaidAmount());
        data.put("status", bill.getStatus());
        data.put("dueDate", bill.getDueDate());
        data.put("paidAt", bill.getPaidAt());
        data.put("notes", bill.getNotes());
        data.put("createdAt", bill.getCreatedAt());
        data.put("updatedAt", bill.getUpdatedAt());

        Map<String, Object> patient = new LinkedHashMap<>();
        patient.put("id", bill.getPatient().getId());
        patient.put("patientId", bill.getPatient().getPatientId());
        Map<String, Object> patientUser = new LinkedHashMap<>();
        patientUser.put("name", bill.getPatient().getUser().getName());
        patientUser.put("email", bill.getPatient().getUser().getEmail());
        patient.put("user", patientUser);

        List<Map<String, Object>> itemPayload = items.stream().map(i -> {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("id", i.getId());
            item.put("billId", bill.getId());
            item.put("description", i.getDescription());
            item.put("quantity", i.getQuantity());
            item.put("unitPrice", i.getUnitPrice());
            item.put("total", i.getTotal());
            return item;
        }).toList();

        data.put("patient", patient);
        data.put("items", itemPayload);
        return data;
    }

    public static Map<String, Object> medicalRecord(MedicalRecord r) {
        Map<String, Object> data = new LinkedHashMap<>();
        data.put("id", r.getId());
        data.put("patientId", r.getPatient().getId());
        data.put("appointmentId", r.getAppointmentId());
        data.put("diagnosis", r.getDiagnosis());
        data.put("symptoms", r.getSymptoms());
        data.put("prescription", r.getPrescription());
        data.put("notes", r.getNotes());
        data.put("recordDate", r.getRecordDate());
        data.put("createdAt", r.getCreatedAt());
        return data;
    }
}
