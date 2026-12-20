package com.campusbook.dto;

import com.campusbook.domain.AvailabilitySlot;
import com.campusbook.domain.SlotStatus;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record SlotDto(
        Long id,
        Long lecturerId,
        LocalDate date,
        LocalTime startTime,
        LocalTime endTime,
        LocalDateTime startDateTime,
        LocalDateTime endDateTime,
        long durationMinutes,
        SlotStatus status,
        boolean editable
) {
    public static SlotDto from(AvailabilitySlot slot, LocalDateTime now, boolean hasActiveAppointment) {
        return new SlotDto(
                slot.getId(),
                slot.getLecturer().getId(),
                slot.getStartTime().toLocalDate(),
                slot.getStartTime().toLocalTime(),
                slot.getEndTime().toLocalTime(),
                slot.getStartTime(),
                slot.getEndTime(),
                slot.getDurationMinutes(),
                slot.getSlotStatus(),
                slot.isEditable(now, hasActiveAppointment)
        );
    }
}
