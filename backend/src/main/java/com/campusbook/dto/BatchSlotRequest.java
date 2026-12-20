package com.campusbook.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record BatchSlotRequest(
        @NotNull(message = "Slot date is required.")
        LocalDate date,

        @NotNull(message = "Start time is required.")
        LocalTime startTime,

        @NotNull(message = "End time is required.")
        LocalTime endTime,

        @NotNull(message = "Duration is required.")
        Integer durationMinutes,

        @Min(value = 1, message = "Weeks must be between 1 and 8.")
        @Max(value = 8, message = "Weeks must be between 1 and 8.")
        Integer weeks
) {
}
