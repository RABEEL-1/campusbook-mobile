package com.campusbook.controller;

import com.campusbook.domain.AppointmentStatus;
import com.campusbook.dto.AppointmentDto;
import com.campusbook.dto.CreateAppointmentRequest;
import com.campusbook.dto.DecisionNoteRequest;
import com.campusbook.security.UserPrincipal;
import com.campusbook.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @GetMapping
    public ResponseEntity<List<AppointmentDto>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) AppointmentStatus status
    ) {
        return ResponseEntity.ok(appointmentService.listForCurrentUser(principal, status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AppointmentDto> getDetail(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(appointmentService.getDetail(principal, id));
    }

    @PostMapping
    public ResponseEntity<AppointmentDto> book(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateAppointmentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(appointmentService.bookSlot(principal, request));
    }

    @PostMapping("/{id}/approve")
    public ResponseEntity<AppointmentDto> approve(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody(required = false) DecisionNoteRequest request
    ) {
        return ResponseEntity.ok(appointmentService.approve(principal, id, request != null ? request.note() : null));
    }

    @PostMapping("/{id}/decline")
    public ResponseEntity<AppointmentDto> decline(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody(required = false) DecisionNoteRequest request
    ) {
        return ResponseEntity.ok(appointmentService.decline(principal, id, request != null ? request.note() : null));
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<AppointmentDto> complete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody(required = false) DecisionNoteRequest request
    ) {
        return ResponseEntity.ok(appointmentService.complete(principal, id, request != null ? request.note() : null));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<AppointmentDto> cancel(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody(required = false) DecisionNoteRequest request
    ) {
        return ResponseEntity.ok(appointmentService.cancel(principal, id, request != null ? request.note() : null));
    }
}
