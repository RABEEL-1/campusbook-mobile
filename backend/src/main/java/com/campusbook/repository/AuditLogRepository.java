package com.campusbook.repository;

import com.campusbook.domain.AuditLog;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {

    @Query("""
            SELECT al FROM AuditLog al
            LEFT JOIN FETCH al.actor
            ORDER BY al.createdAt DESC, al.id DESC
            """)
    List<AuditLog> findRecentWithActor(Pageable pageable);
}
