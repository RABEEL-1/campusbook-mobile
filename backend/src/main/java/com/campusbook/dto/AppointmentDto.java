package com.campusbook.dto;

import com.campusbook.domain.Appointment;
import com.campusbook.domain.AppointmentStatus;
import com.campusbook.domain.AvailabilitySlot;
import com.campusbook.domain.LecturerProfile;
import com.campusbook.domain.User;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public record AppointmentDto(
        Long id,
        Long slotId,
        Long studentId,
        String studentName,
        String studentEmail,
        Long lecturerId,
        String lecturerName,
        String lecturerDepartment,
        String lecturerOffice,
        LocalDate date,
        LocalTime startTime,
        LocalTime endTime,
        LocalDateTime startDateTime,
        LocalDateTime endDateTime,
        long durationMinutes,
        String reason,
        String decisionNote,
        AppointmentStatus status,
        LocalDateTime createdAt,
        LocalDateTime updatedAt
) {
    public static AppointmentDto from(Appointment appointment) {
        AvailabilitySlot slot = appointment.getSlot();
        User student = appointment.getStudent();
        User lecturer = slot.getLecturer();
        LecturerProfile profile = lecturer.getLecturerProfile();
        return new AppointmentDto(
                appointment.getId(),
                slot.getId(),
                student.getId(),
                student.getFullName(),
                student.getEmail(),
                lecturer.getId(),
                lecturer.getFullName(),
                profile != null ? profile.getDepartment() : "General Studies",
                profile != null ? profile.getOffice() : "TBA",
                slot.getStartTime().toLocalDate(),
                slot.getStartTime().toLocalTime(),
                slot.getEndTime().toLocalTime(),
                slot.getStartTime(),
                slot.getEndTime(),
                slot.getDurationMinutes(),
                appointment.getReason(),
                appointment.getDecisionNote(),
                appointment.getStatus(),
                appointment.getCreatedAt(),
                appointment.getUpdatedAt()
        );
    }
}
