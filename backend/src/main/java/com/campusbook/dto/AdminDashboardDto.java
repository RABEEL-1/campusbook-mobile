package com.campusbook.dto;

import java.util.List;

public record AdminDashboardDto(
        long totalUsers,
        long studentCount,
        long lecturerCount,
        long adminCount,
        long activeUsers,
        long inactiveUsers,
        long totalAppointments,
        long pendingAppointments,
        long approvedAppointments,
        long completedAppointments,
        long declinedAppointments,
        long cancelledAppointments,
        boolean allowSelfRegistration,
        List<AuditLogDto> recentAuditLogs
) {
}
