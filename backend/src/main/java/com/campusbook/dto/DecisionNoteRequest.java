package com.campusbook.dto;

import jakarta.validation.constraints.Size;

public record DecisionNoteRequest(
        @Size(max = 1000, message = "Note cannot exceed 1000 characters.")
        String note
) {
}
