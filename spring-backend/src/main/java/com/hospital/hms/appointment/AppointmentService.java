package com.hospital.hms.appointment;

import com.hospital.hms.common.ApiException;
import com.hospital.hms.common.IdGenerator;
import com.hospital.hms.common.ResponseMapper;
import com.hospital.hms.model.Appointment;
import com.hospital.hms.model.AppointmentStatus;
import com.hospital.hms.model.Doctor;
import com.hospital.hms.model.Patient;
import com.hospital.hms.repository.AppointmentRepository;
import com.hospital.hms.repository.DoctorRepository;
import com.hospital.hms.repository.PatientRepository;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;

    public AppointmentService(AppointmentRepository appointmentRepository, PatientRepository patientRepository, DoctorRepository doctorRepository) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<Map<String, Object>> list(String status, String date) {
        AppointmentStatus s = status == null || status.isBlank() ? null : AppointmentStatus.valueOf(status);
        LocalDateTime start = null;
        LocalDateTime end = null;
        if (date != null && !date.isBlank()) {
            LocalDate d = LocalDate.parse(date);
            start = d.atStartOfDay();
            end = d.atTime(23, 59, 59, 999_000_000);
        }

        return appointmentRepository.findForList(s, start, end).stream().map(ResponseMapper::appointment).toList();
    }

    @Transactional
    public Map<String, Object> create(AppointmentController.CreateAppointmentRequest request) {
        Patient patient = patientRepository.findById(request.patientId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid patient"));
        Doctor doctor = doctorRepository.findById(request.doctorId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid doctor"));

        Appointment appointment = new Appointment();
        appointment.setId(IdGenerator.cuidLike());
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setDate(parseDate(request.date()));
        appointment.setStartTime(request.startTime());
        appointment.setEndTime(request.endTime());
        appointment.setReason(request.reason());
        appointment.setStatus(AppointmentStatus.SCHEDULED);
        appointment.setCreatedAt(LocalDateTime.now());
        appointment.setUpdatedAt(LocalDateTime.now());

        return ResponseMapper.appointment(appointmentRepository.save(appointment));
    }

    @Transactional
    public Map<String, Object> update(String id, AppointmentController.UpdateAppointmentRequest request) {
        Appointment appointment = appointmentRepository.findByIdDetailed(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));
        if (request.status() != null) {
            appointment.setStatus(AppointmentStatus.valueOf(request.status()));
        }
        appointment.setNotes(request.notes());
        appointment.setUpdatedAt(LocalDateTime.now());
        return ResponseMapper.appointment(appointmentRepository.save(appointment));
    }

    @Transactional
    public void delete(String id) {
        appointmentRepository.deleteById(id);
    }

    private LocalDateTime parseDate(String value) {
        try {
            return OffsetDateTime.parse(value).toLocalDateTime();
        } catch (Exception ignored) {
            try {
                return LocalDateTime.parse(value);
            } catch (Exception ignoredAgain) {
                return LocalDate.parse(value).atStartOfDay();
            }
        }
    }
}
