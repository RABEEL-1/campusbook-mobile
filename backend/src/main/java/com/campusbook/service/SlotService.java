package com.campusbook.service;

import com.campusbook.domain.AppointmentStatus;
import com.campusbook.domain.AvailabilitySlot;
import com.campusbook.domain.Role;
import com.campusbook.domain.SlotStatus;
import com.campusbook.domain.User;
import com.campusbook.dto.BatchSlotRequest;
import com.campusbook.dto.BatchSlotResponse;
import com.campusbook.dto.CreateSlotRequest;
import com.campusbook.dto.SlotDto;
import com.campusbook.dto.UpdateSlotRequest;
import com.campusbook.exception.ApiException;
import com.campusbook.repository.AppointmentRepository;
import com.campusbook.repository.AvailabilitySlotRepository;
import com.campusbook.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
public class SlotService {

    private static final Set<AppointmentStatus> ACTIVE_APPOINTMENT_STATUSES =
            EnumSet.of(AppointmentStatus.PENDING, AppointmentStatus.APPROVED);
    private static final long MIN_SLOT_MINUTES = 15;
    private static final long MAX_SLOT_MINUTES = 180;

    private final AvailabilitySlotRepository slotRepository;
    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public SlotService(
            AvailabilitySlotRepository slotRepository,
            AppointmentRepository appointmentRepository,
            UserRepository userRepository,
            AuditService auditService
    ) {
        this.slotRepository = slotRepository;
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<SlotDto> listOpenFutureSlotsForLecturer(Long lecturerId, LocalDate fromDate, LocalDate toDate) {
        userRepository.findActiveLecturerWithProfile(lecturerId)
                .orElseThrow(() -> ApiException.notFound("Lecturer not found."));

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        LocalDateTime fromTime = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime toTime = toDate != null ? toDate.atTime(LocalTime.MAX) : null;

        return slotRepository.findOpenFutureSlots(lecturerId, now, fromTime, toTime).stream()
                .map(slot -> SlotDto.from(slot, now, false))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SlotDto> listOwnSlots(Long lecturerId, boolean includePast) {
        requireLecturer(lecturerId);
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        List<AvailabilitySlot> slots = includePast
                ? slotRepository.findByLecturerIdOrderByStartTimeDesc(lecturerId)
                : slotRepository.findByLecturerIdAndEndTimeGreaterThanEqualOrderByStartTimeAsc(lecturerId, now);

        return slots.stream()
                .map(slot -> SlotDto.from(
                        slot,
                        now,
                        appointmentRepository.existsBySlotIdAndStatusIn(slot.getId(), ACTIVE_APPOINTMENT_STATUSES)
                ))
                .toList();
    }

    @Transactional
    public SlotDto createSlot(Long lecturerId, CreateSlotRequest request) {
        User lecturer = requireLecturer(lecturerId);
        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        LocalDateTime start = LocalDateTime.of(request.date(), request.startTime());
        LocalDateTime end = LocalDateTime.of(request.date(), request.endTime());

        validateSlotWindow(start, end, now);
        if (slotRepository.existsOverlappingSlot(lecturerId, start, end, null)) {
            throw ApiException.conflict("This time window overlaps an existing availability slot.");
        }

        AvailabilitySlot slot = slotRepository.save(new AvailabilitySlot(lecturer, start, end, SlotStatus.AVAILABLE));
        auditService.log(lecturer, "slot.created", "availability_slot", slot.getId(),
                "Created slot " + start + " to " + end);
        return SlotDto.from(slot, now, false);
    }

    @Transactional
    public BatchSlotResponse createBatchSlots(Long lecturerId, BatchSlotRequest request) {
        User lecturer = requireLecturer(lecturerId);
        int duration = request.durationMinutes();
        if (duration < MIN_SLOT_MINUTES || duration > MAX_SLOT_MINUTES) {
            throw ApiException.badRequest("Slot duration must be between 15 and 180 minutes.");
        }
        int weeks = request.weeks() != null ? request.weeks() : 1;
        if (!request.endTime().isAfter(request.startTime())) {
            throw ApiException.badRequest("End time must be after start time.");
        }

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        int created = 0;
        int skipped = 0;

        for (int w = 0; w < weeks; w++) {
            LocalDate day = request.date().plusWeeks(w);
            LocalDateTime cursor = LocalDateTime.of(day, request.startTime());
            LocalDateTime windowEnd = LocalDateTime.of(day, request.endTime());

            while (!cursor.plusMinutes(duration).isAfter(windowEnd)) {
                LocalDateTime slotEnd = cursor.plusMinutes(duration);
                if (!cursor.isAfter(now) || slotRepository.existsOverlappingSlot(lecturerId, cursor, slotEnd, null)) {
                    skipped++;
                } else {
                    slotRepository.save(new AvailabilitySlot(lecturer, cursor, slotEnd, SlotStatus.AVAILABLE));
                    created++;
                }
                cursor = slotEnd;
            }
        }

        if (created > 0) {
            auditService.log(lecturer, "slot.batch_created", "availability_slot", null,
                    "Created " + created + " slots (skipped " + skipped + ")");
        }
        return new BatchSlotResponse(created, skipped);
    }

    @Transactional
    public SlotDto updateSlot(Long lecturerId, Long slotId, UpdateSlotRequest request) {
        User lecturer = requireLecturer(lecturerId);
        AvailabilitySlot slot = slotRepository.findByIdForUpdate(slotId)
                .orElseThrow(() -> ApiException.notFound("Availability slot not found."));

        if (!slot.getLecturer().getId().equals(lecturerId)) {
            throw ApiException.forbidden("You can only edit your own availability slots.");
        }

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        boolean hasActive = appointmentRepository.existsBySlotIdAndStatusIn(slotId, ACTIVE_APPOINTMENT_STATUSES);
        if (!slot.isEditable(now, hasActive)) {
            throw ApiException.conflict("Booked, pending, or past slots cannot be edited.");
        }

        LocalDateTime start = LocalDateTime.of(request.date(), request.startTime());
        LocalDateTime end = LocalDateTime.of(request.date(), request.endTime());
        validateSlotWindow(start, end, now);

        if (slotRepository.existsOverlappingSlot(lecturerId, start, end, slotId)) {
            throw ApiException.conflict("Updated time window overlaps another availability slot.");
        }

        slot.setStartTime(start);
        slot.setEndTime(end);
        if (request.status() != null) {
            if (request.status() != SlotStatus.AVAILABLE && request.status() != SlotStatus.CLOSED) {
                throw ApiException.badRequest("Slot status can only be set to AVAILABLE or CLOSED.");
            }
            slot.setSlotStatus(request.status());
        }
        slot = slotRepository.save(slot);
        auditService.log(lecturer, "slot.updated", "availability_slot", slot.getId(),
                "Updated slot to " + start + " - " + end + " (" + slot.getSlotStatus() + ")");
        return SlotDto.from(slot, now, false);
    }

    @Transactional
    public void deleteSlot(Long lecturerId, Long slotId) {
        User lecturer = requireLecturer(lecturerId);
        AvailabilitySlot slot = slotRepository.findByIdForUpdate(slotId)
                .orElseThrow(() -> ApiException.notFound("Availability slot not found."));

        if (!slot.getLecturer().getId().equals(lecturerId)) {
            throw ApiException.forbidden("You can only delete your own availability slots.");
        }

        LocalDateTime now = LocalDateTime.now(ZoneOffset.UTC);
        boolean hasActive = appointmentRepository.existsBySlotIdAndStatusIn(slotId, ACTIVE_APPOINTMENT_STATUSES);
        if (hasActive || slot.getSlotStatus() == SlotStatus.PENDING || slot.getSlotStatus() == SlotStatus.BOOKED) {
            throw ApiException.conflict("Slots with pending or booked appointments cannot be deleted.");
        }

        if (appointmentRepository.existsBySlotId(slotId)) {
            // Historical appointments reference this slot with ON DELETE RESTRICT; close it instead
            slot.setSlotStatus(SlotStatus.CLOSED);
            slotRepository.save(slot);
            auditService.log(lecturer, "slot.closed", "availability_slot", slot.getId(),
                    "Closed slot with historical appointments");
            return;
        }

        if (!slot.isFuture(now)) {
            throw ApiException.conflict("Past availability slots cannot be deleted.");
        }

        slotRepository.delete(slot);
        auditService.log(lecturer, "slot.deleted", "availability_slot", slotId, "Deleted availability slot");
    }

    private void validateSlotWindow(LocalDateTime start, LocalDateTime end, LocalDateTime now) {
        if (!end.isAfter(start)) {
            throw ApiException.badRequest("End time must be after start time.");
        }
        if (!start.isAfter(now)) {
            throw ApiException.badRequest("Availability slots must be scheduled in the future.");
        }
        long minutes = Duration.between(start, end).toMinutes();
        if (minutes < MIN_SLOT_MINUTES || minutes > MAX_SLOT_MINUTES) {
            throw ApiException.badRequest("Slot duration must be between 15 and 180 minutes.");
        }
    }

    private User requireLecturer(Long lecturerId) {
        User user = userRepository.findById(lecturerId)
                .orElseThrow(() -> ApiException.notFound("Lecturer account not found."));
        if (user.getRole() != Role.LECTURER) {
            throw ApiException.forbidden("Only lecturers can manage availability slots.");
        }
        return user;
    }
}
