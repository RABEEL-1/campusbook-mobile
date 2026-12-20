package com.campusbook.dto;

import com.campusbook.domain.LecturerProfile;
import com.campusbook.domain.Role;
import com.campusbook.domain.User;
import com.campusbook.domain.UserStatus;
import com.fasterxml.jackson.annotation.JsonInclude;

import java.time.LocalDateTime;

public record UserDto(
        Long id,
        String fullName,
        String email,
        Role role,
        UserStatus status,
        LocalDateTime createdAt,
        @JsonInclude(JsonInclude.Include.NON_NULL)
        LecturerProfileSummaryDto lecturerProfile,
        @JsonInclude(JsonInclude.Include.NON_NULL)
        Long unreadNotifications
) {
    public static UserDto from(User user, LecturerProfile profile, Long unreadNotifications) {
        LecturerProfileSummaryDto profileDto = null;
        if (profile != null) {
            profileDto = new LecturerProfileSummaryDto(
                    profile.getDepartment(),
                    profile.getOffice(),
                    profile.getBiography(),
                    profile.getContactEmail()
            );
        }
        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getStatus(),
                user.getCreatedAt(),
                profileDto,
                unreadNotifications
        );
    }

    public static UserDto from(User user) {
        return from(user, null, null);
    }
}
