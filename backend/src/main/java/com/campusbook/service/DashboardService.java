package com.campusbook.service;

import com.campusbook.domain.Appointment;
import com.campusbook.domain.AppointmentStatus;
import com.campusbook.domain.Role;
import com.campusbook.domain.SlotStatus;
import com.campusbook.domain.UserStatus;
import com.campusbook.dto.AdminDashboardDto;
import com.campusbook.dto.AppointmentDto;
import com.campusbook.dto.AuditLogDto;
import com.campusbook.dto.LecturerDashboardDto;
import com.campusbook.dto.LecturerDto;
import com.campusbook.dto.LecturerProfileDto;
import com.campusbook.dto.StudentDashboardDto;
import com.campusbook.repository.AppointmentRepository;
import com.campusbook.repository.AuditLogRepository;
import com.campusbook.repository.AvailabilitySlotRepository;
import com.campusbook.repository.NotificationRepository;
import com.campusbook.repository.UserRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.EnumSet;
import java.util.List;

@Service
public class DashboardService {

    private final AppointmentRepository appointmentRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final LecturerService lecturerService;
    private final SystemSettingsService systemSettingsService;

    public DashboardService(
            AppointmentRepository appointmentRepository,
            AvailabilitySlotRepository slotRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository,
            AuditLogRepository auditLogRepository,
            LecturerService lecturerService,
            SystemSettingsService systemSettingsService
    ) {
        this.appointmentRepository = appointmentRepository;
        this.slotRepository = slotRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.lecturerService = lecturerService;
        this.systemSettingsService = systemSettingsService;
    }

    @Transactional(readOnly = true)
    public StudentDashboardDto getStudentDashboard(Long studentId) {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        List<Appointment> upcomingEntities = appointmentRepository.findUpcomingForStudent(
                studentId,
                EnumSet.of(AppointmentStatus.APPROVED, AppointmentStatus.PENDING),
                now
        );
        List<AppointmentDto> upcoming = upcomingEntities.stream().map(AppointmentDto::from).toList();
        AppointmentDto next = upcoming.stream()
                .filter(a -> a.status() == AppointmentStatus.APPROVED)
                .findFirst()
                .orElse(upcoming.isEmpty() ? null : upcoming.get(0));

        List<LecturerDto> featuredLecturers = lecturerService.listLecturers(null, null).stream()
                .limit(6)
                .toList();

        return new StudentDashboardDto(
                appointmentRepository.countByStudentId(studentId),
                appointmentRepository.countByStudentIdAndStatus(studentId, AppointmentStatus.PENDING),
                appointmentRepository.countByStudentIdAndStatus(studentId, AppointmentStatus.APPROVED),
                appointmentRepository.countByStudentIdAndStatus(studentId, AppointmentStatus.COMPLETED),
                appointmentRepository.countByStudentIdAndStatus(studentId, AppointmentStatus.DECLINED),
                appointmentRepository.countByStudentIdAndStatus(studentId, AppointmentStatus.CANCELLED),
                notificationRepository.countByUserIdAndReadFalse(studentId),
                next,
                upcoming,
                featuredLecturers
        );
    }

    @Transactional(readOnly = true)
    public LecturerDashboardDto getLecturerDashboard(Long lecturerId) {
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        LocalDate today = now.toLocalDate();
        LocalDateTime startOfToday = today.atStartOfDay();
        LocalDateTime startOfTomorrow = today.plusDays(1).atStartOfDay();

        List<AppointmentDto> pending = appointmentRepository
                .findByLecturerIdAndOptionalStatus(lecturerId, AppointmentStatus.PENDING)
                .stream()
                .map(AppointmentDto::from)
                .toList();

        List<AppointmentDto> todaySchedule = appointmentRepository
                .findLecturerAppointmentsInRange(
                        lecturerId,
                        EnumSet.of(AppointmentStatus.APPROVED, AppointmentStatus.PENDING),
                        startOfToday,
                        startOfTomorrow
                )
                .stream()
                .map(AppointmentDto::from)
                .toList();

        AppointmentDto next = appointmentRepository
                .findByLecturerIdAndOptionalStatus(lecturerId, AppointmentStatus.APPROVED)
                .stream()
                .filter(a -> a.getSlot().getStartTime().isAfter(now))
                .findFirst()
                .map(AppointmentDto::from)
                .orElse(null);

        LecturerProfileDto profile = lecturerService.getOwnProfile(lecturerId);

        return new LecturerDashboardDto(
                appointmentRepository.countBySlotLecturerIdAndStatus(lecturerId, AppointmentStatus.PENDING),
                appointmentRepository.countBySlotLecturerIdAndStatus(lecturerId, AppointmentStatus.APPROVED),
                appointmentRepository.countBySlotLecturerIdAndStatus(lecturerId, AppointmentStatus.COMPLETED),
                slotRepository.countByLecturerIdAndSlotStatusAndStartTimeAfter(lecturerId, SlotStatus.AVAILABLE, now),
                notificationRepository.countByUserIdAndReadFalse(lecturerId),
                profile,
                next,
                pending,
                todaySchedule
        );
    }

    @Transactional(readOnly = true)
    public AdminDashboardDto getAdminDashboard() {
        List<AuditLogDto> recentLogs = auditLogRepository.findRecentWithActor(PageRequest.of(0, 15))
                .stream()
                .map(AuditLogDto::from)
                .toList();

        return new AdminDashboardDto(
                userRepository.count(),
                userRepository.countByRole(Role.STUDENT),
                userRepository.countByRole(Role.LECTURER),
                userRepository.countByRole(Role.ADMIN),
                userRepository.countByStatus(UserStatus.ACTIVE),
                userRepository.countByStatus(UserStatus.INACTIVE),
                appointmentRepository.count(),
                appointmentRepository.countByStatus(AppointmentStatus.PENDING),
                appointmentRepository.countByStatus(AppointmentStatus.APPROVED),
                appointmentRepository.countByStatus(AppointmentStatus.COMPLETED),
                appointmentRepository.countByStatus(AppointmentStatus.DECLINED),
                appointmentRepository.countByStatus(AppointmentStatus.CANCELLED),
                systemSettingsService.isSelfRegistrationAllowed(),
                recentLogs
        );
    }
}
