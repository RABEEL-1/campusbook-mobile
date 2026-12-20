package com.campusbook.dto;

import com.campusbook.domain.SlotStatus;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record UpdateSlotRequest(
        @NotNull(message = "Slot date is required.")
        LocalDate date,

        @NotNull(message = "Start time is required.")
        LocalTime startTime,

        @NotNull(message = "End time is required.")
        LocalTime endTime,

        SlotStatus status
) {
}
