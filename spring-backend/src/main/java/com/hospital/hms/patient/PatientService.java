package com.hospital.hms.patient;

import com.hospital.hms.common.ApiException;
import com.hospital.hms.common.IdGenerator;
import com.hospital.hms.common.ResponseMapper;
import com.hospital.hms.model.Gender;
import com.hospital.hms.model.Patient;
import com.hospital.hms.model.Role;
import com.hospital.hms.model.User;
import com.hospital.hms.repository.AppointmentRepository;
import com.hospital.hms.repository.BillRepository;
import com.hospital.hms.repository.MedicalRecordRepository;
import com.hospital.hms.repository.PatientRepository;
import com.hospital.hms.repository.UserRepository;
import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final BillRepository billRepository;
    private final MedicalRecordRepository medicalRecordRepository;
    private final PasswordEncoder passwordEncoder;

    public PatientService(
            PatientRepository patientRepository,
            UserRepository userRepository,
            AppointmentRepository appointmentRepository,
            BillRepository billRepository,
            MedicalRecordRepository medicalRecordRepository,
            PasswordEncoder passwordEncoder) {
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.billRepository = billRepository;
        this.medicalRecordRepository = medicalRecordRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public Map<String, Object> list(String search, int page, int limit) {
        PageRequest pageable = PageRequest.of(Math.max(0, page - 1), limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Patient> result = patientRepository.search(search == null ? "" : search, pageable);
        List<Map<String, Object>> patients = result.stream().map(ResponseMapper::patient).toList();
        return Map.of("patients", patients, "total", result.getTotalElements(), "page", page, "limit", limit);
    }

    @Transactional
    public Map<String, Object> create(PatientController.CreatePatientRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Email already exists");
        }

        User user = new User();
        user.setId(IdGenerator.cuidLike());
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode(request.password() == null ? "Patient@123" : request.password()));
        user.setRole(Role.PATIENT);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);

        long count = patientRepository.count();
        Patient patient = new Patient();
        patient.setId(IdGenerator.cuidLike());
        patient.setUser(user);
        patient.setPatientId(IdGenerator.sequentialCode("PAT", count, 5));
        patient.setPhone(request.phone());
        patient.setDateOfBirth(parseDate(request.dateOfBirth()));
        patient.setGender(request.gender() == null ? Gender.OTHER : Gender.valueOf(request.gender()));
        patient.setBloodGroup(request.bloodGroup());
        patient.setAddress(request.address());
        patient.setEmergencyContact(request.emergencyContact());
        patient.setAllergies(request.allergies());
        patient.setCreatedAt(LocalDateTime.now());
        patient.setUpdatedAt(LocalDateTime.now());

        return ResponseMapper.patient(patientRepository.save(patient));
    }

    public Map<String, Object> getById(String id) {
        Patient patient = patientRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient not found"));

        Map<String, Object> payload = new LinkedHashMap<>(ResponseMapper.patient(patient));
        payload.put("appointments", appointmentRepository.findTop10ByPatientIdOrderByDateDesc(id).stream().limit(10).map(ResponseMapper::appointment).toList());
        payload.put("bills", billRepository.findAllDetailed().stream().filter(b -> b.getPatient().getId().equals(id)).limit(5)
                .map(b -> ResponseMapper.bill(b, java.util.List.of())).toList());
        payload.put("records", medicalRecordRepository.findTop5ByPatient_IdOrderByRecordDateDesc(id).stream().map(ResponseMapper::medicalRecord).toList());
        return payload;
    }

    @Transactional
    public Map<String, Object> update(String id, PatientController.UpdatePatientRequest request) {
        Patient patient = patientRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Patient not found"));

        if (request.name() != null) {
            patient.getUser().setName(request.name());
        }
        if (request.email() != null) {
            patient.getUser().setEmail(request.email());
        }
        if (request.phone() != null) patient.setPhone(request.phone());
        if (request.dateOfBirth() != null) patient.setDateOfBirth(parseDate(request.dateOfBirth()));
        if (request.gender() != null) patient.setGender(Gender.valueOf(request.gender()));
        if (request.bloodGroup() != null) patient.setBloodGroup(request.bloodGroup());
        if (request.address() != null) patient.setAddress(request.address());
        if (request.emergencyContact() != null) patient.setEmergencyContact(request.emergencyContact());
        if (request.allergies() != null) patient.setAllergies(request.allergies());
        if (request.medicalHistory() != null) patient.setMedicalHistory(request.medicalHistory());

        patient.getUser().setUpdatedAt(LocalDateTime.now());
        patient.setUpdatedAt(LocalDateTime.now());
        userRepository.save(patient.getUser());
        return ResponseMapper.patient(patientRepository.save(patient));
    }

    @Transactional
    public void delete(String id) {
        patientRepository.deleteById(id);
    }

    private LocalDateTime parseDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return java.time.OffsetDateTime.parse(value).toLocalDateTime();
        } catch (Exception ignored) {
            return LocalDate.parse(value).atStartOfDay();
        }
    }
}
