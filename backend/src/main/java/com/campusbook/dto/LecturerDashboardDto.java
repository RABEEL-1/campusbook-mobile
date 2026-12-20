package com.campusbook.dto;

import java.util.List;

public record LecturerDashboardDto(
        long pendingCount,
        long approvedCount,
        long completedCount,
        long openFutureSlots,
        long unreadNotifications,
        LecturerProfileDto profile,
        AppointmentDto nextAppointment,
        List<AppointmentDto> pendingRequests,
        List<AppointmentDto> todaySchedule
) {
}
