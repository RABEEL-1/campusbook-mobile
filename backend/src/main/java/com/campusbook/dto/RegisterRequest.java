package com.campusbook.dto;

import com.campusbook.domain.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Full name is required.")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
        String fullName,

        @NotBlank(message = "Email address is required.")
        @Email(message = "Please enter a valid email address.")
        @Size(max = 180, message = "Email address cannot exceed 180 characters.")
        String email,

        @NotBlank(message = "Password is required.")
        @Size(min = 8, max = 128, message = "Password must be at least 8 characters long.")
        String password,

        Role role,

        @Size(max = 120, message = "Department cannot exceed 120 characters.")
        String department,

        @Size(max = 120, message = "Office cannot exceed 120 characters.")
        String office
) {
}
