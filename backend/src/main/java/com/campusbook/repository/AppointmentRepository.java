package com.campusbook.repository;

import com.campusbook.domain.Appointment;
import com.campusbook.domain.AppointmentStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
            SELECT a FROM Appointment a
            JOIN FETCH a.slot s
            JOIN FETCH s.lecturer l
            LEFT JOIN FETCH l.lecturerProfile
            JOIN FETCH a.student
            WHERE a.id = :id
            """)
    Optional<Appointment> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            SELECT a FROM Appointment a
            JOIN FETCH a.slot s
            JOIN FETCH s.lecturer l
            LEFT JOIN FETCH l.lecturerProfile
            JOIN FETCH a.student
            WHERE a.id = :id
            """)
    Optional<Appointment> findDetailById(@Param("id") Long id);

    @Query("""
            SELECT a FROM Appointment a
            JOIN FETCH a.slot s
            JOIN FETCH s.lecturer l
            LEFT JOIN FETCH l.lecturerProfile
            JOIN FETCH a.student
            WHERE a.student.id = :studentId
              AND (:status IS NULL OR a.status = :status)
            ORDER BY s.startTime DESC
            """)
    List<Appointment> findByStudentIdAndOptionalStatus(
            @Param("studentId") Long studentId,
            @Param("status") AppointmentStatus status
    );

    @Query("""
            SELECT a FROM Appointment a
            JOIN FETCH a.slot s
            JOIN FETCH s.lecturer l
            LEFT JOIN FETCH l.lecturerProfile
            JOIN FETCH a.student
            WHERE s.lecturer.id = :lecturerId
              AND (:status IS NULL OR a.status = :status)
            ORDER BY s.startTime ASC
            """)
    List<Appointment> findByLecturerIdAndOptionalStatus(
            @Param("lecturerId") Long lecturerId,
            @Param("status") AppointmentStatus status
    );

    @Query("""
            SELECT a FROM Appointment a
            JOIN FETCH a.slot s
            JOIN FETCH s.lecturer l
            LEFT JOIN FETCH l.lecturerProfile
            JOIN FETCH a.student
            WHERE (:status IS NULL OR a.status = :status)
            ORDER BY s.startTime DESC
            """)
    List<Appointment> findAllWithDetails(@Param("status") AppointmentStatus status);

    @Query("""
            SELECT a FROM Appointment a
            JOIN FETCH a.slot s
            JOIN FETCH s.lecturer l
            LEFT JOIN FETCH l.lecturerProfile
            JOIN FETCH a.student
            WHERE a.student.id = :studentId
              AND a.status IN :statuses
              AND s.startTime > :now
            ORDER BY s.startTime ASC
            """)
    List<Appointment> findUpcomingForStudent(
            @Param("studentId") Long studentId,
            @Param("statuses") Collection<AppointmentStatus> statuses,
            @Param("now") LocalDateTime now
    );

    @Query("""
            SELECT a FROM Appointment a
            JOIN FETCH a.slot s
            JOIN FETCH s.lecturer l
            LEFT JOIN FETCH l.lecturerProfile
            JOIN FETCH a.student
            WHERE s.lecturer.id = :lecturerId
              AND a.status IN :statuses
              AND s.startTime >= :fromTime
              AND s.startTime < :toTime
            ORDER BY s.startTime ASC
            """)
    List<Appointment> findLecturerAppointmentsInRange(
            @Param("lecturerId") Long lecturerId,
            @Param("statuses") Collection<AppointmentStatus> statuses,
            @Param("fromTime") LocalDateTime fromTime,
            @Param("toTime") LocalDateTime toTime
    );

    @Query("""
            SELECT COUNT(a) > 0 FROM Appointment a
            JOIN a.slot s
            WHERE a.student.id = :studentId
              AND a.status = com.campusbook.domain.AppointmentStatus.APPROVED
              AND s.startTime < :endTime
              AND s.endTime > :startTime
              AND (:excludeId IS NULL OR a.id <> :excludeId)
            """)
    boolean existsOverlappingApprovedForStudent(
            @Param("studentId") Long studentId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("excludeId") Long excludeId
    );

    boolean existsBySlotIdAndStatusIn(Long slotId, Collection<AppointmentStatus> statuses);

    boolean existsBySlotId(Long slotId);

    long countByStudentId(Long studentId);

    long countByStudentIdAndStatus(Long studentId, AppointmentStatus status);

    long countBySlotLecturerIdAndStatus(Long lecturerId, AppointmentStatus status);

    long countByStatus(AppointmentStatus status);
}
