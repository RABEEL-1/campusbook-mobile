package com.campusbook.repository;

import com.campusbook.domain.LecturerProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface LecturerProfileRepository extends JpaRepository<LecturerProfile, Long> {

    @Query("""
            SELECT DISTINCT lp.department FROM LecturerProfile lp
            JOIN lp.user u
            WHERE u.role = com.campusbook.domain.Role.LECTURER
              AND u.status = com.campusbook.domain.UserStatus.ACTIVE
              AND lp.department <> ''
            ORDER BY lp.department ASC
            """)
    List<String> findActiveDepartments();
}
