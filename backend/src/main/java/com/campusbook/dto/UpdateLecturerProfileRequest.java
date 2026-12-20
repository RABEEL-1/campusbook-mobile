package com.campusbook.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateLecturerProfileRequest(
        @NotBlank(message = "Department is required.")
        @Size(max = 120, message = "Department cannot exceed 120 characters.")
        String department,

        @Size(max = 120, message = "Office cannot exceed 120 characters.")
        String office,

        @Size(max = 1500, message = "Biography cannot exceed 1500 characters.")
        String biography,

        @Email(message = "Please enter a valid contact email address.")
        @Size(max = 180, message = "Contact email cannot exceed 180 characters.")
        String contactEmail
) {
}
