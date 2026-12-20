package com.campusbook.controller;

import com.campusbook.dto.BatchSlotRequest;
import com.campusbook.dto.BatchSlotResponse;
import com.campusbook.dto.CreateSlotRequest;
import com.campusbook.dto.LecturerDto;
import com.campusbook.dto.LecturerProfileDto;
import com.campusbook.dto.SlotDto;
import com.campusbook.dto.UpdateLecturerProfileRequest;
import com.campusbook.dto.UpdateSlotRequest;
import com.campusbook.security.UserPrincipal;
import com.campusbook.service.LecturerService;
import com.campusbook.service.SlotService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api")
public class LecturerController {

    private final LecturerService lecturerService;
    private final SlotService slotService;

    public LecturerController(LecturerService lecturerService, SlotService slotService) {
        this.lecturerService = lecturerService;
        this.slotService = slotService;
    }

    @GetMapping("/lecturers")
    public ResponseEntity<List<LecturerDto>> listLecturers(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String department
    ) {
        return ResponseEntity.ok(lecturerService.listLecturers(q, department));
    }

    @GetMapping("/lecturers/departments")
    public ResponseEntity<List<String>> listDepartments() {
        return ResponseEntity.ok(lecturerService.listDepartments());
    }

    @GetMapping("/lecturers/{id}")
    public ResponseEntity<LecturerDto> getLecturer(@PathVariable Long id) {
        return ResponseEntity.ok(lecturerService.getLecturer(id));
    }

    @GetMapping("/lecturers/{id}/slots")
    public ResponseEntity<List<SlotDto>> getLecturerOpenSlots(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to
    ) {
        return ResponseEntity.ok(slotService.listOpenFutureSlotsForLecturer(id, from, to));
    }

    @GetMapping("/lecturer/profile")
    public ResponseEntity<LecturerProfileDto> getOwnProfile(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(lecturerService.getOwnProfile(principal.getId()));
    }

    @PutMapping("/lecturer/profile")
    public ResponseEntity<LecturerProfileDto> updateOwnProfile(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody UpdateLecturerProfileRequest request
    ) {
        return ResponseEntity.ok(lecturerService.updateOwnProfile(principal.getId(), request));
    }

    @GetMapping("/lecturer/slots")
    public ResponseEntity<List<SlotDto>> listOwnSlots(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "false") boolean includePast
    ) {
        return ResponseEntity.ok(slotService.listOwnSlots(principal.getId(), includePast));
    }

    @PostMapping("/lecturer/slots")
    public ResponseEntity<SlotDto> createSlot(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateSlotRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(slotService.createSlot(principal.getId(), request));
    }

    @PostMapping("/lecturer/slots/batch")
    public ResponseEntity<BatchSlotResponse> createBatchSlots(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody BatchSlotRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(slotService.createBatchSlots(principal.getId(), request));
    }

    @PutMapping("/lecturer/slots/{id}")
    public ResponseEntity<SlotDto> updateSlot(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateSlotRequest request
    ) {
        return ResponseEntity.ok(slotService.updateSlot(principal.getId(), id, request));
    }

    @DeleteMapping("/lecturer/slots/{id}")
    public ResponseEntity<Void> deleteSlot(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        slotService.deleteSlot(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
