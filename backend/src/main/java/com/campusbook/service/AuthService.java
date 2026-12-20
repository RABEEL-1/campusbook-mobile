package com.campusbook.service;

import com.campusbook.domain.LecturerProfile;
import com.campusbook.domain.LoginAttempt;
import com.campusbook.domain.Role;
import com.campusbook.domain.User;
import com.campusbook.domain.UserStatus;
import com.campusbook.dto.AuthResponse;
import com.campusbook.dto.LoginRequest;
import com.campusbook.dto.RegisterRequest;
import com.campusbook.dto.UserDto;
import com.campusbook.exception.ApiException;
import com.campusbook.repository.LecturerProfileRepository;
import com.campusbook.repository.LoginAttemptRepository;
import com.campusbook.repository.NotificationRepository;
import com.campusbook.repository.UserRepository;
import com.campusbook.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.Locale;
import java.util.Map;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final LecturerProfileRepository lecturerProfileRepository;
    private final LoginAttemptRepository loginAttemptRepository;
    private final NotificationRepository notificationRepository;
    private final SystemSettingsService systemSettingsService;
    private final AuditService auditService;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TransactionTemplate transactionTemplate;
    private final int maxLoginAttempts;
    private final int loginWindowMinutes;

    public AuthService(
            UserRepository userRepository,
            LecturerProfileRepository lecturerProfileRepository,
            LoginAttemptRepository loginAttemptRepository,
            NotificationRepository notificationRepository,
            SystemSettingsService systemSettingsService,
            AuditService auditService,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            TransactionTemplate transactionTemplate,
            @Value("${app.security.max-login-attempts:5}") int maxLoginAttempts,
            @Value("${app.security.login-window-minutes:15}") int loginWindowMinutes
    ) {
        this.userRepository = userRepository;
        this.lecturerProfileRepository = lecturerProfileRepository;
        this.loginAttemptRepository = loginAttemptRepository;
        this.notificationRepository = notificationRepository;
        this.systemSettingsService = systemSettingsService;
        this.auditService = auditService;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.transactionTemplate = transactionTemplate;
        this.maxLoginAttempts = maxLoginAttempts;
        this.loginWindowMinutes = loginWindowMinutes;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (!systemSettingsService.isSelfRegistrationAllowed()) {
            throw ApiException.forbidden("Self-registration is currently disabled. Please contact an administrator.");
        }

        Role role = request.role() != null ? request.role() : Role.STUDENT;
        if (role != Role.STUDENT && role != Role.LECTURER) {
            throw ApiException.badRequest("Self-registration is only available for student and lecturer accounts.",
                    Map.of("role", "Must be STUDENT or LECTURER."));
        }

        String fullName = request.fullName().trim();
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String department = request.department() != null ? request.department().trim() : "";
        String office = request.office() != null ? request.office().trim() : "";

        if (role == Role.LECTURER && department.isEmpty()) {
            throw ApiException.badRequest("Please enter your department for lecturer accounts.",
                    Map.of("department", "Department is required for lecturer accounts."));
        }

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw ApiException.conflict("An account with that email address already exists.");
        }

        User user = new User(
                fullName,
                email,
                passwordEncoder.encode(request.password()),
                role,
                UserStatus.ACTIVE
        );
        user = userRepository.save(user);

        LecturerProfile profile = null;
        if (role == Role.LECTURER) {
            profile = new LecturerProfile(
                    user,
                    department,
                    office.isEmpty() ? "TBA" : office,
                    "",
                    email
            );
            profile = lecturerProfileRepository.save(profile);
        }

        auditService.log(user, "auth.registered", "user", user.getId(), "Registered as " + role.name());
        String token = jwtService.generateToken(user);
        return new AuthResponse(token, "Bearer", jwtService.getExpirationSeconds(), UserDto.from(user, profile, 0L));
    }

    public AuthResponse login(LoginRequest request, String clientIp) {
        String email = request.email().trim().toLowerCase(Locale.ROOT);
        String ip = normalizeIp(clientIp);

        if (isRateLimited(email, ip)) {
            throw ApiException.tooManyRequests("Too many failed sign-in attempts. Please wait a few minutes and try again.");
        }

        User user = userRepository.findByEmailIgnoreCase(email).orElse(null);
        if (user == null || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            loginAttemptRepository.save(new LoginAttempt(email, ip));
            throw ApiException.unauthorized("Invalid email address or password.");
        }

        if (!user.isActiveAccount()) {
            throw ApiException.forbidden("This account has been deactivated. Please contact an administrator.");
        }

        return transactionTemplate.execute(status -> {
            loginAttemptRepository.deleteByEmailAndIpAddress(email, ip);
            auditService.log(user, "auth.login", "user", user.getId(), "Signed in from " + ip);
            LecturerProfile profile = user.getRole() == Role.LECTURER
                    ? lecturerProfileRepository.findById(user.getId()).orElse(null)
                    : null;
            long unread = notificationRepository.countByUserIdAndReadFalse(user.getId());
            String token = jwtService.generateToken(user);
            return new AuthResponse(token, "Bearer", jwtService.getExpirationSeconds(), UserDto.from(user, profile, unread));
        });
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> ApiException.unauthorized("User not found."));
        LecturerProfile profile = user.getRole() == Role.LECTURER
                ? lecturerProfileRepository.findById(user.getId()).orElse(null)
                : null;
        long unread = notificationRepository.countByUserIdAndReadFalse(user.getId());
        return UserDto.from(user, profile, unread);
    }

    private boolean isRateLimited(String email, String ip) {
        LocalDateTime cutoff = LocalDateTime.now(ZoneOffset.UTC).minusMinutes(loginWindowMinutes);
        long emailCount = loginAttemptRepository.countByEmailAndAttemptedAtGreaterThanEqual(email, cutoff);
        long ipCount = loginAttemptRepository.countByIpAddressAndAttemptedAtGreaterThanEqual(ip, cutoff);
        return emailCount >= maxLoginAttempts || ipCount >= (long) maxLoginAttempts * 3;
    }

    private String normalizeIp(String clientIp) {
        if (clientIp == null || clientIp.isBlank()) {
            return "unknown";
        }
        String trimmed = clientIp.trim();
        return trimmed.length() <= 64 ? trimmed : trimmed.substring(0, 64);
    }
}
