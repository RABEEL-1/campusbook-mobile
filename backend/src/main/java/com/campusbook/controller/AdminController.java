package com.campusbook.controller;

import com.campusbook.domain.AppointmentStatus;
import com.campusbook.domain.Role;
import com.campusbook.domain.UserStatus;
import com.campusbook.dto.AdminCreateUserRequest;
import com.campusbook.dto.AppointmentDto;
import com.campusbook.dto.AuditLogDto;
import com.campusbook.dto.SystemSettingsDto;
import com.campusbook.dto.UpdateUserRoleRequest;
import com.campusbook.dto.UpdateUserStatusRequest;
import com.campusbook.dto.UserDto;
import com.campusbook.security.UserPrincipal;
import com.campusbook.service.AdminService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> listUsers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Role role,
            @RequestParam(required = false) UserStatus status
    ) {
        return ResponseEntity.ok(adminService.listUsers(q, role, status));
    }

    @PostMapping("/users")
    public ResponseEntity<UserDto> createUser(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody AdminCreateUserRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createUser(principal.getId(), request));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<UserDto> updateUserStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserStatusRequest request
    ) {
        return ResponseEntity.ok(adminService.updateUserStatus(principal.getId(), id, request));
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<UserDto> updateUserRole(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRoleRequest request
    ) {
        return ResponseEntity.ok(adminService.updateUserRole(principal.getId(), id, request));
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentDto>> listAppointments(
            @RequestParam(required = false) AppointmentStatus status
    ) {
        return ResponseEntity.ok(adminService.listAllAppointments(status));
    }

    @GetMapping("/audit")
    public ResponseEntity<List<AuditLogDto>> listAuditLogs(
            @RequestParam(defaultValue = "30") int limit
    ) {
        return ResponseEntity.ok(adminService.listAuditLogs(limit));
    }

    @GetMapping("/settings")
    public ResponseEntity<SystemSettingsDto> getSettings() {
        return ResponseEntity.ok(adminService.getSettings());
    }

    @PutMapping("/settings")
    public ResponseEntity<SystemSettingsDto> updateSettings(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody SystemSettingsDto request
    ) {
        return ResponseEntity.ok(adminService.updateSettings(principal.getId(), request));
    }
}
