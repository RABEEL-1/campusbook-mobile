package com.campusbook.repository;

import com.campusbook.domain.LoginAttempt;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;

public interface LoginAttemptRepository extends JpaRepository<LoginAttempt, Long> {

    long countByEmailAndAttemptedAtGreaterThanEqual(String email, LocalDateTime cutoff);

    long countByIpAddressAndAttemptedAtGreaterThanEqual(String ipAddress, LocalDateTime cutoff);

    void deleteByEmailAndIpAddress(String email, String ipAddress);
}
