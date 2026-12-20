package com.campusbook.dto;

import com.campusbook.domain.LecturerProfile;
import com.campusbook.domain.User;

public record LecturerDto(
        Long id,
        String fullName,
        String email,
        String department,
        String office,
        String biography,
        String contactEmail,
        long openSlotCount
) {
    public static LecturerDto from(User lecturer, long openSlotCount) {
        LecturerProfile profile = lecturer.getLecturerProfile();
        return new LecturerDto(
                lecturer.getId(),
                lecturer.getFullName(),
                lecturer.getEmail(),
                profile != null ? profile.getDepartment() : "General Studies",
                profile != null ? profile.getOffice() : "TBA",
                profile != null ? profile.getBiography() : "",
                profile != null && !profile.getContactEmail().isBlank() ? profile.getContactEmail() : lecturer.getEmail(),
                openSlotCount
        );
    }
}
