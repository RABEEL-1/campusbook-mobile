package com.campusbook.dto;

import com.campusbook.domain.LecturerProfile;
import com.campusbook.domain.User;

public record LecturerProfileDto(
        Long lecturerId,
        String fullName,
        String email,
        String department,
        String office,
        String biography,
        String contactEmail
) {
    public static LecturerProfileDto from(User user, LecturerProfile profile) {
        return new LecturerProfileDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                profile.getDepartment(),
                profile.getOffice(),
                profile.getBiography(),
                profile.getContactEmail()
        );
    }
}
