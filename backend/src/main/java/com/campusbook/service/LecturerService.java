package com.campusbook.service;

import com.campusbook.domain.LecturerProfile;
import com.campusbook.domain.Role;
import com.campusbook.domain.User;
import com.campusbook.dto.LecturerDto;
import com.campusbook.dto.LecturerProfileDto;
import com.campusbook.dto.UpdateLecturerProfileRequest;
import com.campusbook.exception.ApiException;
import com.campusbook.repository.AvailabilitySlotRepository;
import com.campusbook.repository.LecturerProfileRepository;
import com.campusbook.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class LecturerService {

    private final UserRepository userRepository;
    private final LecturerProfileRepository lecturerProfileRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final AuditService auditService;

    public LecturerService(
            UserRepository userRepository,
            LecturerProfileRepository lecturerProfileRepository,
            AvailabilitySlotRepository slotRepository,
            AuditService auditService
    ) {
        this.userRepository = userRepository;
        this.lecturerProfileRepository = lecturerProfileRepository;
        this.slotRepository = slotRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<LecturerDto> listLecturers(String query, String department) {
        String normalizedQ = (query != null && !query.isBlank()) ? query.trim() : null;
        String normalizedDept = (department != null && !department.isBlank()) ? department.trim() : null;

        List<User> lecturers = userRepository.searchActiveLecturers(normalizedQ, normalizedDept);
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        Map<Long, Long> openSlotCounts = new HashMap<>();
        for (Object[] row : slotRepository.countOpenFutureSlotsByLecturer(now)) {
            openSlotCounts.put((Long) row[0], (Long) row[1]);
        }

        return lecturers.stream()
                .map(l -> LecturerDto.from(l, openSlotCounts.getOrDefault(l.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<String> listDepartments() {
        return lecturerProfileRepository.findActiveDepartments();
    }

    @Transactional(readOnly = true)
    public LecturerDto getLecturer(Long lecturerId) {
        User lecturer = userRepository.findActiveLecturerWithProfile(lecturerId)
                .orElseThrow(() -> ApiException.notFound("Lecturer not found."));
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        long openCount = slotRepository.countByLecturerIdAndSlotStatusAndStartTimeAfter(
                lecturerId, com.campusbook.domain.SlotStatus.AVAILABLE, now);
        return LecturerDto.from(lecturer, openCount);
    }

    @Transactional(readOnly = true)
    public LecturerProfileDto getOwnProfile(Long lecturerId) {
        User lecturer = requireLecturer(lecturerId);
        LecturerProfile profile = lecturerProfileRepository.findById(lecturerId)
                .orElseGet(() -> new LecturerProfile(lecturer, "General Studies", "TBA", "", lecturer.getEmail()));
        return LecturerProfileDto.from(lecturer, profile);
    }

    @Transactional
    public LecturerProfileDto updateOwnProfile(Long lecturerId, UpdateLecturerProfileRequest request) {
        User lecturer = requireLecturer(lecturerId);
        LecturerProfile profile = lecturerProfileRepository.findById(lecturerId)
                .orElseGet(() -> new LecturerProfile(lecturer, "General Studies", "TBA", "", lecturer.getEmail()));

        profile.setDepartment(request.department().trim());
        profile.setOffice(request.office() != null && !request.office().isBlank() ? request.office().trim() : "TBA");
        profile.setBiography(request.biography() != null ? request.biography().trim() : "");
        profile.setContactEmail(
                request.contactEmail() != null && !request.contactEmail().isBlank()
                        ? request.contactEmail().trim().toLowerCase()
                        : lecturer.getEmail()
        );
        profile = lecturerProfileRepository.save(profile);
        auditService.log(lecturer, "lecturer.profile_updated", "lecturer_profile", lecturerId,
                "Updated profile (" + profile.getDepartment() + ")");
        return LecturerProfileDto.from(lecturer, profile);
    }

    private User requireLecturer(Long lecturerId) {
        User user = userRepository.findById(lecturerId)
                .orElseThrow(() -> ApiException.notFound("Lecturer account not found."));
        if (user.getRole() != Role.LECTURER) {
            throw ApiException.forbidden("Only lecturers can manage lecturer profiles.");
        }
        return user;
    }
}
