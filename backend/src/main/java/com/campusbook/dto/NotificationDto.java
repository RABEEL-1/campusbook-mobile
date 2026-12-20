package com.campusbook.dto;

import com.campusbook.domain.Notification;

import java.time.LocalDateTime;

public record NotificationDto(
        Long id,
        Long appointmentId,
        String message,
        boolean read,
        LocalDateTime createdAt
) {
    public static NotificationDto from(Notification notification) {
        return new NotificationDto(
                notification.getId(),
                notification.getAppointment() != null ? notification.getAppointment().getId() : null,
                notification.getMessage(),
                notification.isRead(),
                notification.getCreatedAt()
        );
    }
}
