package com.campusbook.dto;

import com.campusbook.domain.Role;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record UpdateUserRoleRequest(
        @NotNull(message = "Role is required.")
        Role role,

        @Size(max = 120)
        String department,

        @Size(max = 120)
        String office
) {
}
