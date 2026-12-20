package com.campusbook.dto;

public record BatchSlotResponse(
        int createdCount,
        int skippedCount
) {
}
