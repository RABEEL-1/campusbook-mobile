package com.campusbook.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CreateAppointmentRequest(
        @NotNull(message = "Availability slot is required.")
        Long slotId,

        @NotBlank(message = "Please provide a reason for the appointment.")
        @Size(min = 5, max = 1000, message = "Reason must be between 5 and 1000 characters.")
        String reason
) {
}
