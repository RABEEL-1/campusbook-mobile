package com.campusbook.service;

import com.campusbook.domain.AppointmentStatus;
import com.campusbook.domain.LecturerProfile;
import com.campusbook.domain.Role;
import com.campusbook.domain.User;
import com.campusbook.domain.UserStatus;
import com.campusbook.dto.AdminCreateUserRequest;
import com.campusbook.dto.AppointmentDto;
import com.campusbook.dto.AuditLogDto;
import com.campusbook.dto.SystemSettingsDto;
import com.campusbook.dto.UpdateUserRoleRequest;
import com.campusbook.dto.UpdateUserStatusRequest;
import com.campusbook.dto.UserDto;
import com.campusbook.exception.ApiException;
import com.campusbook.repository.AppointmentRepository;
import com.campusbook.repository.AuditLogRepository;
import com.campusbook.repository.LecturerProfileRepository;
import com.campusbook.repository.NotificationRepository;
import com.campusbook.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final LecturerProfileRepository lecturerProfileRepository;
    private final AppointmentRepository appointmentRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final SystemSettingsService systemSettingsService;
    private final AuditService auditService;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            UserRepository userRepository,
            LecturerProfileRepository lecturerProfileRepository,
            AppointmentRepository appointmentRepository,
            NotificationRepository notificationRepository,
            AuditLogRepository auditLogRepository,
            SystemSettingsService systemSettingsService,
            AuditService auditService,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.lecturerProfileRepository = lecturerProfileRepository;
        this.appointmentRepository = appointmentRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.systemSettingsService = systemSettingsService;
        this.auditService = auditService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<UserDto> listUsers(String query, Role role, UserStatus status) {
        String normalizedQ = (query != null && !query.isBlank()) ? query.trim() : null;
        return userRepository.searchUsers(normalizedQ, role, status).stream()
                .map(u -> UserDto.from(u, u.getLecturerProfile(), 0L))
                .toList();
    }

    @Transactional
    public UserDto createUser(Long adminId, AdminCreateUserRequest request) {
        User admin = requireAdmin(adminId);
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with that email address already exists.");
        }

        String department = request.department() != null ? request.department().trim() : "";
        String office = request.office() != null ? request.office().trim() : "";
        if (request.role() == Role.LECTURER && department.isEmpty()) {
            throw ApiException.badRequest("Department is required for lecturer accounts.",
                    Map.of("department", "Department is required for lecturer accounts."));
        }

        User user = userRepository.save(new User(
                request.fullName().trim(),
                email,
                passwordEncoder.encode(request.password()),
                request.role(),
                UserStatus.ACTIVE
        ));

        LecturerProfile profile = null;
        if (request.role() == Role.LECTURER) {
            profile = lecturerProfileRepository.save(new LecturerProfile(
                    user,
                    department,
                    office.isEmpty() ? "TBA" : office,
                    "",
                    email
            ));
        }

        auditService.log(admin, "admin.user_created", "user", user.getId(),
                "Created " + request.role().name() + " account for " + email);
        return UserDto.from(user, profile, 0L);
    }

    @Transactional
    public UserDto updateUserStatus(Long adminId, Long targetUserId, UpdateUserStatusRequest request) {
        User admin = requireAdmin(adminId);
        if (adminId.equals(targetUserId) && request.status() == UserStatus.INACTIVE) {
            throw ApiException.badRequest("You cannot deactivate your own administrator account.");
        }

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> ApiException.notFound("User not found."));
        target.setStatus(request.status());
        target = userRepository.save(target);

        auditService.log(admin, "admin.user_status_updated", "user", target.getId(),
                "Set status to " + request.status().name() + " for " + target.getEmail());

        LecturerProfile profile = target.getRole() == Role.LECTURER
                ? lecturerProfileRepository.findById(target.getId()).orElse(null)
                : null;
        long unread = notificationRepository.countByUserIdAndReadFalse(target.getId());
        return UserDto.from(target, profile, unread);
    }

    @Transactional
    public UserDto updateUserRole(Long adminId, Long targetUserId, UpdateUserRoleRequest request) {
        User admin = requireAdmin(adminId);
        if (adminId.equals(targetUserId) && request.role() != Role.ADMIN) {
            throw ApiException.badRequest("You cannot remove your own administrator role.");
        }

        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> ApiException.notFound("User not found."));
        Role previousRole = target.getRole();
        target.setRole(request.role());
        target = userRepository.save(target);

        LecturerProfile profile = null;
        if (request.role() == Role.LECTURER) {
            profile = lecturerProfileRepository.findById(target.getId()).orElse(null);
            if (profile == null) {
                String dept = (request.department() != null && !request.department().isBlank())
                        ? request.department().trim()
                        : "General Studies";
                String office = (request.office() != null && !request.office().isBlank())
                        ? request.office().trim()
                        : "TBA";
                profile = lecturerProfileRepository.save(new LecturerProfile(target, dept, office, "", target.getEmail()));
            }
        }

        auditService.log(admin, "admin.user_role_updated", "user", target.getId(),
                "Changed role from " + previousRole.name() + " to " + request.role().name());

        long unread = notificationRepository.countByUserIdAndReadFalse(target.getId());
        return UserDto.from(target, profile, unread);
    }

    @Transactional(readOnly = true)
    public List<AppointmentDto> listAllAppointments(AppointmentStatus status) {
        return appointmentRepository.findAllWithDetails(status).stream()
                .map(AppointmentDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AuditLogDto> listAuditLogs(int limit) {
        int safeLimit = Math.max(1, Math.min(limit, 200));
        return auditLogRepository.findRecentWithActor(PageRequest.of(0, safeLimit)).stream()
                .map(AuditLogDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public SystemSettingsDto getSettings() {
        return new SystemSettingsDto(systemSettingsService.isSelfRegistrationAllowed());
    }

    @Transactional
    public SystemSettingsDto updateSettings(Long adminId, SystemSettingsDto request) {
        User admin = requireAdmin(adminId);
        boolean updated = systemSettingsService.setSelfRegistrationAllowed(request.allowSelfRegistration(), admin);
        return new SystemSettingsDto(updated);
    }

    private User requireAdmin(Long adminId) {
        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> ApiException.unauthorized("Administrator account not found."));
        if (admin.getRole() != Role.ADMIN) {
            throw ApiException.forbidden("Administrator privileges are required.");
        }
        return admin;
    }
}
