package com.campusbook.dto;

public record LecturerProfileSummaryDto(
        String department,
        String office,
        String biography,
        String contactEmail
) {
}
