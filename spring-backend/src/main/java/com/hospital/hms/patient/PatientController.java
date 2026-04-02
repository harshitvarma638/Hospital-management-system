package com.hospital.hms.patient;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/patients")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @GetMapping
    public Map<String, Object> list(
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit) {
        return patientService.list(search, page, limit);
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody CreatePatientRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(patientService.create(request));
    }

    @GetMapping("/{id}")
    public Map<String, Object> getById(@PathVariable String id) {
        return patientService.getById(id);
    }

    @PatchMapping("/{id}")
    public Map<String, Object> update(@PathVariable String id, @RequestBody UpdatePatientRequest request) {
        return patientService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable String id) {
        patientService.delete(id);
        return Map.of("success", true);
    }

    public record CreatePatientRequest(
            @NotBlank String name,
            @NotBlank @Email String email,
            String password,
            String phone,
            String dateOfBirth,
            String gender,
            String bloodGroup,
            String address,
            String emergencyContact,
            String allergies) {
    }

    public record UpdatePatientRequest(
            String name,
            String email,
            String phone,
            String dateOfBirth,
            String gender,
            String bloodGroup,
            String address,
            String emergencyContact,
            String allergies,
            String medicalHistory) {
    }
}
