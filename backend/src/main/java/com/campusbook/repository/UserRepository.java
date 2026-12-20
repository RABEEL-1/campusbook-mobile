package com.campusbook.repository;

import com.campusbook.domain.Role;
import com.campusbook.domain.User;
import com.campusbook.domain.UserStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    long countByRole(Role role);

    long countByStatus(UserStatus status);

    @Query("""
            SELECT u FROM User u
            LEFT JOIN FETCH u.lecturerProfile lp
            WHERE u.role = com.campusbook.domain.Role.LECTURER
              AND u.status = com.campusbook.domain.UserStatus.ACTIVE
              AND (:department IS NULL OR LOWER(lp.department) = LOWER(:department))
              AND (:q IS NULL
                   OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(lp.department) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(lp.office) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(lp.biography) LIKE LOWER(CONCAT('%', :q, '%')))
            ORDER BY u.fullName ASC
            """)
    List<User> searchActiveLecturers(@Param("q") String q, @Param("department") String department);

    @Query("""
            SELECT u FROM User u
            LEFT JOIN FETCH u.lecturerProfile
            WHERE u.id = :id
              AND u.role = com.campusbook.domain.Role.LECTURER
              AND u.status = com.campusbook.domain.UserStatus.ACTIVE
            """)
    Optional<User> findActiveLecturerWithProfile(@Param("id") Long id);

    @Query("""
            SELECT u FROM User u
            LEFT JOIN FETCH u.lecturerProfile
            WHERE (:role IS NULL OR u.role = :role)
              AND (:status IS NULL OR u.status = :status)
              AND (:q IS NULL
                   OR LOWER(u.fullName) LIKE LOWER(CONCAT('%', :q, '%'))
                   OR LOWER(u.email) LIKE LOWER(CONCAT('%', :q, '%')))
            ORDER BY u.createdAt DESC
            """)
    List<User> searchUsers(
            @Param("q") String q,
            @Param("role") Role role,
            @Param("status") UserStatus status
    );
}
