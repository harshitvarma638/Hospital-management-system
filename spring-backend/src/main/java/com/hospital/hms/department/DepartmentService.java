package com.hospital.hms.department;

import com.hospital.hms.common.IdGenerator;
import com.hospital.hms.common.ResponseMapper;
import com.hospital.hms.model.Department;
import com.hospital.hms.model.DepartmentType;
import com.hospital.hms.repository.DepartmentRepository;
import com.hospital.hms.repository.DoctorRepository;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;

    public DepartmentService(DepartmentRepository departmentRepository, DoctorRepository doctorRepository) {
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<Map<String, Object>> getAll() {
        return departmentRepository.findAll().stream()
                .sorted(Comparator.comparing(Department::getName))
            .map(d -> ResponseMapper.department(d, doctorRepository.countByDepartment_Id(d.getId())))
                .toList();
    }

    public Map<String, Object> create(DepartmentController.DepartmentRequest request) {
        Department department = new Department();
        department.setId(IdGenerator.cuidLike());
        department.setName(request.name());
        department.setType(DepartmentType.valueOf(request.type()));
        department.setDescription(request.description());
        department.setCreatedAt(LocalDateTime.now());
        Department saved = departmentRepository.save(department);
        return ResponseMapper.department(saved, 0L);
    }
}
