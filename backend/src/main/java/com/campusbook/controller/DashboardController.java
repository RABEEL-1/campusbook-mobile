package com.campusbook.controller;

import com.campusbook.dto.AdminDashboardDto;
import com.campusbook.dto.LecturerDashboardDto;
import com.campusbook.dto.StudentDashboardDto;
import com.campusbook.security.UserPrincipal;
import com.campusbook.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/student")
    public ResponseEntity<StudentDashboardDto> studentDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(dashboardService.getStudentDashboard(principal.getId()));
    }

    @GetMapping("/lecturer")
    public ResponseEntity<LecturerDashboardDto> lecturerDashboard(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(dashboardService.getLecturerDashboard(principal.getId()));
    }

    @GetMapping("/admin")
    public ResponseEntity<AdminDashboardDto> adminDashboard() {
        return ResponseEntity.ok(dashboardService.getAdminDashboard());
    }
}
