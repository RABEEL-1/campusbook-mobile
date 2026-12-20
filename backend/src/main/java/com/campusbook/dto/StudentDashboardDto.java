package com.campusbook.dto;

import java.util.List;

public record StudentDashboardDto(
        long totalAppointments,
        long pendingCount,
        long approvedCount,
        long completedCount,
        long declinedCount,
        long cancelledCount,
        long unreadNotifications,
        AppointmentDto nextAppointment,
        List<AppointmentDto> upcomingAppointments,
        List<LecturerDto> featuredLecturers
) {
}
