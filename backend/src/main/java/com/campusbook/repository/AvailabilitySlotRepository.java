package com.campusbook.repository;

import com.campusbook.domain.AvailabilitySlot;
import com.campusbook.domain.SlotStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, Long> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT s FROM AvailabilitySlot s JOIN FETCH s.lecturer WHERE s.id = :id")
    Optional<AvailabilitySlot> findByIdForUpdate(@Param("id") Long id);

    @Query("""
            SELECT s FROM AvailabilitySlot s
            WHERE s.lecturer.id = :lecturerId
              AND s.slotStatus = com.campusbook.domain.SlotStatus.AVAILABLE
              AND s.startTime > :now
              AND (:fromTime IS NULL OR s.startTime >= :fromTime)
              AND (:toTime IS NULL OR s.startTime <= :toTime)
            ORDER BY s.startTime ASC
            """)
    List<AvailabilitySlot> findOpenFutureSlots(
            @Param("lecturerId") Long lecturerId,
            @Param("now") LocalDateTime now,
            @Param("fromTime") LocalDateTime fromTime,
            @Param("toTime") LocalDateTime toTime
    );

    List<AvailabilitySlot> findByLecturerIdAndEndTimeGreaterThanEqualOrderByStartTimeAsc(
            Long lecturerId, LocalDateTime now);

    List<AvailabilitySlot> findByLecturerIdOrderByStartTimeDesc(Long lecturerId);

    @Query("""
            SELECT COUNT(s) > 0 FROM AvailabilitySlot s
            WHERE s.lecturer.id = :lecturerId
              AND s.startTime < :endTime
              AND s.endTime > :startTime
              AND (:excludeId IS NULL OR s.id <> :excludeId)
            """)
    boolean existsOverlappingSlot(
            @Param("lecturerId") Long lecturerId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("excludeId") Long excludeId
    );

    @Query("""
            SELECT s.lecturer.id, COUNT(s) FROM AvailabilitySlot s
            WHERE s.slotStatus = com.campusbook.domain.SlotStatus.AVAILABLE
              AND s.startTime > :now
            GROUP BY s.lecturer.id
            """)
    List<Object[]> countOpenFutureSlotsByLecturer(@Param("now") LocalDateTime now);

    long countByLecturerIdAndSlotStatusAndStartTimeAfter(Long lecturerId, SlotStatus status, LocalDateTime now);
}
