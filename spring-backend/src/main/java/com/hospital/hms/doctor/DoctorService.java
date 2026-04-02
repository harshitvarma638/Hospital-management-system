package com.hospital.hms.doctor;

import com.hospital.hms.common.ApiException;
import com.hospital.hms.common.IdGenerator;
import com.hospital.hms.common.ResponseMapper;
import com.hospital.hms.model.Department;
import com.hospital.hms.model.Doctor;
import com.hospital.hms.model.Role;
import com.hospital.hms.model.User;
import com.hospital.hms.repository.AppointmentRepository;
import com.hospital.hms.repository.DepartmentRepository;
import com.hospital.hms.repository.DoctorRepository;
import com.hospital.hms.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final PasswordEncoder passwordEncoder;

    public DoctorService(
            DoctorRepository doctorRepository,
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            AppointmentRepository appointmentRepository,
            PasswordEncoder passwordEncoder) {
        this.doctorRepository = doctorRepository;
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Map<String, Object>> getAll() {
        return doctorRepository.findAllWithUserAndDepartment().stream()
                .map(d -> ResponseMapper.doctor(d, appointmentRepository.countByDoctor_Id(d.getId())))
                .toList();
    }

    public Map<String, Object> create(DoctorController.CreateDoctorRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Email already exists");
        }

        Department department = departmentRepository.findById(request.departmentId())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid department"));

        User user = new User();
        user.setId(IdGenerator.cuidLike());
        user.setName(request.name());
        user.setEmail(request.email());
        user.setPassword(passwordEncoder.encode("Doctor@123"));
        user.setRole(Role.DOCTOR);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        userRepository.save(user);

        long count = doctorRepository.count();
        Doctor doctor = new Doctor();
        doctor.setId(IdGenerator.cuidLike());
        doctor.setUser(user);
        doctor.setEmployeeId(IdGenerator.sequentialCode("DOC", count, 5));
        doctor.setDepartment(department);
        doctor.setSpecialization(request.specialization());
        doctor.setPhone(request.phone());
        doctor.setQualification(request.qualification());
        doctor.setExperience(request.experience());
        doctor.setConsultationFee(request.consultationFee() == null ? 0.0 : request.consultationFee());
        doctor.setIsAvailable(true);
        doctor.setCreatedAt(LocalDateTime.now());
        doctor.setUpdatedAt(LocalDateTime.now());

        Doctor saved = doctorRepository.save(doctor);
        return ResponseMapper.doctor(saved, 0L);
    }
}
