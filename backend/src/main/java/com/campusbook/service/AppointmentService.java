package com.campusbook.service;

import com.campusbook.domain.Appointment;
import com.campusbook.domain.AppointmentStatus;
import com.campusbook.domain.AvailabilitySlot;
import com.campusbook.domain.Notification;
import com.campusbook.domain.Role;
import com.campusbook.domain.SlotStatus;
import com.campusbook.domain.User;
import com.campusbook.dto.AppointmentDto;
import com.campusbook.dto.CreateAppointmentRequest;
import com.campusbook.exception.ApiException;
import com.campusbook.repository.AppointmentRepository;
import com.campusbook.repository.AvailabilitySlotRepository;
import com.campusbook.repository.NotificationRepository;
import com.campusbook.repository.UserRepository;
import com.campusbook.security.UserPrincipal;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class AppointmentService {

    private static final DateTimeFormatter HUMAN_SLOT_FMT = DateTimeFormatter.ofPattern("EEE d MMM, HH:mm");

    private final AppointmentRepository appointmentRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final AuditService auditService;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            AvailabilitySlotRepository slotRepository,
            UserRepository userRepository,
            NotificationRepository notificationRepository,
            AuditService auditService
    ) {
        this.appointmentRepository = appointmentRepository;
        this.slotRepository = slotRepository;
        this.userRepository = userRepository;
        this.notificationRepository = notificationRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentDto> listForCurrentUser(UserPrincipal principal, AppointmentStatus status) {
        List<Appointment> appointments = switch (principal.getRole()) {
            case STUDENT -> appointmentRepository.findByStudentIdAndOptionalStatus(principal.getId(), status);
            case LECTURER -> appointmentRepository.findByLecturerIdAndOptionalStatus(principal.getId(), status);
            case ADMIN -> appointmentRepository.findAllWithDetails(status);
        };
        return appointments.stream().map(AppointmentDto::from).toList();
    }

    @Transactional(readOnly = true)
    public AppointmentDto getDetail(UserPrincipal principal, Long appointmentId) {
        Appointment appointment = appointmentRepository.findDetailById(appointmentId)
                .orElseThrow(() -> ApiException.notFound("Appointment not found."));
        boolean allowed = principal.getRole() == Role.ADMIN
                || appointment.getStudent().getId().equals(principal.getId())
                || appointment.getSlot().getLecturer().getId().equals(principal.getId());
        if (!allowed) {
            throw ApiException.forbidden("You do not have access to this appointment.");
        }
        return AppointmentDto.from(appointment);
    }

    @Transactional
    public AppointmentDto bookSlot(UserPrincipal principal, CreateAppointmentRequest request) {
        if (principal.getRole() != Role.STUDENT) {
            throw ApiException.forbidden("Only students can book lecturer appointments.");
        }

        User student = userRepository.findById(principal.getId())
                .orElseThrow(() -> ApiException.unauthorized("Student account not found."));
        AvailabilitySlot slot = slotRepository.findByIdForUpdate(request.slotId())
                .orElseThrow(() -> ApiException.notFound("Availability slot not found."));

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        if (!slot.isFuture(now)) {
            throw ApiException.conflict("This time slot is in the past and can no longer be booked.");
        }
        if (slot.getSlotStatus() != SlotStatus.AVAILABLE) {
            throw ApiException.conflict("This time slot is no longer available.");
        }
        if (!slot.getLecturer().isActiveAccount()) {
            throw ApiException.conflict("This lecturer account is currently inactive.");
        }
        if (appointmentRepository.existsOverlappingApprovedForStudent(
                student.getId(), slot.getStartTime(), slot.getEndTime(), null)) {
            throw ApiException.conflict("You already have an approved appointment overlapping this time.");
        }

        slot.setSlotStatus(SlotStatus.PENDING);
        slotRepository.save(slot);

        Appointment appointment = new Appointment(
                slot,
                student,
                request.reason().trim(),
                AppointmentStatus.PENDING
        );

        try {
            appointment = appointmentRepository.saveAndFlush(appointment);
        } catch (DataIntegrityViolationException ex) {
            throw ApiException.conflict("This time slot was just reserved by another student.");
        }

        User lecturer = slot.getLecturer();
        notifyUser(lecturer, appointment,
                student.getFullName() + " requested an appointment on " + formatSlot(slot) + ".");
        auditService.log(student, "appointment.booked", "appointment", appointment.getId(),
                "Booked slot " + slot.getId() + " with " + lecturer.getFullName());

        return AppointmentDto.from(appointmentRepository.findDetailById(appointment.getId()).orElse(appointment));
    }

    @Transactional
    public AppointmentDto approve(UserPrincipal principal, Long appointmentId, String note) {
        Appointment appointment = lockAppointmentForLecturer(principal, appointmentId);
        ensureTransition(appointment, AppointmentStatus.APPROVED);

        AvailabilitySlot slot = slotRepository.findByIdForUpdate(appointment.getSlot().getId())
                .orElseThrow(() -> ApiException.notFound("Availability slot not found."));

        if (appointmentRepository.existsOverlappingApprovedForStudent(
                appointment.getStudent().getId(), slot.getStartTime(), slot.getEndTime(), appointment.getId())) {
            throw ApiException.conflict("This student already has another approved appointment at this time.");
        }

        appointment.setStatus(AppointmentStatus.APPROVED);
        appointment.setDecisionNote(cleanNote(note));
        slot.setSlotStatus(SlotStatus.BOOKED);

        slotRepository.save(slot);
        appointment = appointmentRepository.save(appointment);

        User lecturer = slot.getLecturer();
        notifyUser(appointment.getStudent(), appointment,
                lecturer.getFullName() + " approved your appointment for " + formatSlot(slot) + ".");
        auditService.log(lecturer, "appointment.approved", "appointment", appointment.getId(),
                "Approved appointment for " + appointment.getStudent().getFullName());

        return AppointmentDto.from(appointment);
    }

    @Transactional
    public AppointmentDto decline(UserPrincipal principal, Long appointmentId, String note) {
        Appointment appointment = lockAppointmentForLecturer(principal, appointmentId);
        ensureTransition(appointment, AppointmentStatus.DECLINED);

        AvailabilitySlot slot = slotRepository.findByIdForUpdate(appointment.getSlot().getId())
                .orElseThrow(() -> ApiException.notFound("Availability slot not found."));

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        appointment.setStatus(AppointmentStatus.DECLINED);
        appointment.setDecisionNote(cleanNote(note));
        slot.setSlotStatus(slot.isFuture(now) ? SlotStatus.AVAILABLE : SlotStatus.CLOSED);

        slotRepository.save(slot);
        appointment = appointmentRepository.save(appointment);

        User lecturer = slot.getLecturer();
        notifyUser(appointment.getStudent(), appointment,
                lecturer.getFullName() + " declined your request for " + formatSlot(slot) + ".");
        auditService.log(lecturer, "appointment.declined", "appointment", appointment.getId(),
                "Declined appointment for " + appointment.getStudent().getFullName());

        return AppointmentDto.from(appointment);
    }

    @Transactional
    public AppointmentDto complete(UserPrincipal principal, Long appointmentId, String note) {
        Appointment appointment = lockAppointmentForLecturer(principal, appointmentId);
        ensureTransition(appointment, AppointmentStatus.COMPLETED);

        AvailabilitySlot slot = slotRepository.findByIdForUpdate(appointment.getSlot().getId())
                .orElseThrow(() -> ApiException.notFound("Availability slot not found."));

        appointment.setStatus(AppointmentStatus.COMPLETED);
        if (note != null && !note.isBlank()) {
            appointment.setDecisionNote(cleanNote(note));
        }
        slot.setSlotStatus(SlotStatus.CLOSED);

        slotRepository.save(slot);
        appointment = appointmentRepository.save(appointment);

        User lecturer = slot.getLecturer();
        notifyUser(appointment.getStudent(), appointment,
                lecturer.getFullName() + " marked your appointment on " + formatSlot(slot) + " as completed.");
        auditService.log(lecturer, "appointment.completed", "appointment", appointment.getId(),
                "Completed appointment with " + appointment.getStudent().getFullName());

        return AppointmentDto.from(appointment);
    }

    @Transactional
    public AppointmentDto cancel(UserPrincipal principal, Long appointmentId, String note) {
        Appointment appointment = appointmentRepository.findByIdForUpdate(appointmentId)
                .orElseThrow(() -> ApiException.notFound("Appointment not found."));

        boolean isStudentOwner = appointment.getStudent().getId().equals(principal.getId());
        boolean isLecturerOwner = appointment.getSlot().getLecturer().getId().equals(principal.getId());
        boolean isAdmin = principal.getRole() == Role.ADMIN;

        if (!isStudentOwner && !isLecturerOwner && !isAdmin) {
            throw ApiException.forbidden("You do not have permission to cancel this appointment.");
        }

        ensureTransition(appointment, AppointmentStatus.CANCELLED);

        AvailabilitySlot slot = slotRepository.findByIdForUpdate(appointment.getSlot().getId())
                .orElseThrow(() -> ApiException.notFound("Availability slot not found."));

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        appointment.setStatus(AppointmentStatus.CANCELLED);
        if (note != null && !note.isBlank()) {
            appointment.setDecisionNote(cleanNote(note));
        }
        slot.setSlotStatus(slot.isFuture(now) ? SlotStatus.AVAILABLE : SlotStatus.CLOSED);

        slotRepository.save(slot);
        appointment = appointmentRepository.save(appointment);

        User actor = userRepository.findById(principal.getId()).orElse(null);
        if (isStudentOwner) {
            notifyUser(slot.getLecturer(), appointment,
                    appointment.getStudent().getFullName() + " cancelled their appointment on " + formatSlot(slot) + ".");
        } else if (isLecturerOwner) {
            notifyUser(appointment.getStudent(), appointment,
                    slot.getLecturer().getFullName() + " cancelled the appointment on " + formatSlot(slot) + ".");
        } else {
            notifyUser(appointment.getStudent(), appointment,
                    "An administrator cancelled your appointment on " + formatSlot(slot) + ".");
            notifyUser(slot.getLecturer(), appointment,
                    "An administrator cancelled the appointment with " + appointment.getStudent().getFullName()
                            + " on " + formatSlot(slot) + ".");
        }

        auditService.log(actor, "appointment.cancelled", "appointment", appointment.getId(),
                "Cancelled by " + principal.getRole().name());

        return AppointmentDto.from(appointment);
    }

    private Appointment lockAppointmentForLecturer(UserPrincipal principal, Long appointmentId) {
        if (principal.getRole() != Role.LECTURER) {
            throw ApiException.forbidden("Only the assigned lecturer can perform this action.");
        }
        Appointment appointment = appointmentRepository.findByIdForUpdate(appointmentId)
                .orElseThrow(() -> ApiException.notFound("Appointment not found."));
        if (!appointment.getSlot().getLecturer().getId().equals(principal.getId())) {
            throw ApiException.forbidden("You can only manage appointments for your own slots.");
        }
        return appointment;
    }

    private void ensureTransition(Appointment appointment, AppointmentStatus target) {
        if (!appointment.canTransitionTo(target)) {
            throw ApiException.conflict(
                    "Cannot change appointment status from " + appointment.getStatus() + " to " + target + ".");
        }
    }

    private void notifyUser(User recipient, Appointment appointment, String message) {
        String safeMessage = message.length() <= 500 ? message : message.substring(0, 500);
        notificationRepository.save(new Notification(recipient, appointment, safeMessage));
    }

    private String cleanNote(String note) {
        return note == null ? "" : note.trim();
    }

    private String formatSlot(AvailabilitySlot slot) {
        return slot.getStartTime().format(HUMAN_SLOT_FMT);
    }
}
