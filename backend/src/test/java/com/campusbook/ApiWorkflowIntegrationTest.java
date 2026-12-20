package com.campusbook;

import com.campusbook.domain.Role;
import com.campusbook.domain.User;
import com.campusbook.domain.UserStatus;
import com.campusbook.repository.AppointmentRepository;
import com.campusbook.repository.AuditLogRepository;
import com.campusbook.repository.AvailabilitySlotRepository;
import com.campusbook.repository.LecturerProfileRepository;
import com.campusbook.repository.LoginAttemptRepository;
import com.campusbook.repository.NotificationRepository;
import com.campusbook.repository.UserRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ApiWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private LecturerProfileRepository lecturerProfileRepository;

    @Autowired
    private AvailabilitySlotRepository slotRepository;

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private LoginAttemptRepository loginAttemptRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private String adminToken;
    private String lecturerToken;
    private Long lecturerId;
    private String student1Token;
    private String student2Token;

    @BeforeEach
    void setUp() throws Exception {
        notificationRepository.deleteAll();
        appointmentRepository.deleteAll();
        slotRepository.deleteAll();
        auditLogRepository.deleteAll();
        loginAttemptRepository.deleteAll();
        lecturerProfileRepository.deleteAll();
        userRepository.deleteAll();

        userRepository.save(new User(
                "Admin User",
                "admin@test.edu",
                passwordEncoder.encode("Password123!"),
                Role.ADMIN,
                UserStatus.ACTIVE
        ));

        adminToken = loginAndGetToken("admin@test.edu", "Password123!");

        // Ensure self-registration is enabled
        mockMvc.perform(put("/api/admin/settings")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("allowSelfRegistration", true))))
                .andExpect(status().isOk());

        JsonNode lecturerAuth = registerUser("Dr. Ada Lovelace", "ada@test.edu", "Password123!", "LECTURER", "Computer Science", "CS-101");
        lecturerToken = lecturerAuth.get("accessToken").asText();
        lecturerId = lecturerAuth.get("user").get("id").asLong();

        student1Token = registerUser("Student One", "s1@test.edu", "Password123!", "STUDENT", null, null)
                .get("accessToken").asText();
        student2Token = registerUser("Student Two", "s2@test.edu", "Password123!", "STUDENT", null, null)
                .get("accessToken").asText();
    }

    @Test
    void endToEndBookingApprovalAndCompletionFlow() throws Exception {
        LocalDate futureDate = LocalDate.now(ZoneOffset.UTC).plusDays(2);

        // Lecturer creates a slot
        MvcResult slotRes = mockMvc.perform(post("/api/lecturer/slots")
                        .header("Authorization", "Bearer " + lecturerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of(
                                "date", futureDate.toString(),
                                "startTime", "10:00",
                                "endTime", "10:30"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("AVAILABLE"))
                .andReturn();
        long slotId = readJson(slotRes).get("id").asLong();

        // Overlapping slot is rejected
        mockMvc.perform(post("/api/lecturer/slots")
                        .header("Authorization", "Bearer " + lecturerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of(
                                "date", futureDate.toString(),
                                "startTime", "10:15",
                                "endTime", "10:45"
                        ))))
                .andExpect(status().isConflict());

        // Student discovers lecturer and open slot
        mockMvc.perform(get("/api/lecturers")
                        .param("department", "Computer Science")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].fullName").value("Dr. Ada Lovelace"))
                .andExpect(jsonPath("$[0].openSlotCount").value(1));

        // Student 1 books the slot
        MvcResult bookRes = mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + student1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of(
                                "slotId", slotId,
                                "reason", "Reviewing distributed systems project architecture"
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();
        long appointmentId = readJson(bookRes).get("id").asLong();

        // Double booking same slot by Student 2 fails with 409
        mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + student2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of(
                                "slotId", slotId,
                                "reason", "Attempting to double book the same slot"
                        ))))
                .andExpect(status().isConflict());

        // Lecturer cannot delete a pending slot
        mockMvc.perform(delete("/api/lecturer/slots/" + slotId)
                        .header("Authorization", "Bearer " + lecturerToken))
                .andExpect(status().isConflict());

        // Lecturer approves the request
        mockMvc.perform(post("/api/appointments/" + appointmentId + "/approve")
                        .header("Authorization", "Bearer " + lecturerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("note", "Bring your ER diagram"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andExpect(jsonPath("$.decisionNote").value("Bring your ER diagram"));

        // Student 1 receives notification and can mark all read
        mockMvc.perform(get("/api/notifications")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.unreadCount").value(1));

        mockMvc.perform(post("/api/notifications/read-all")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.updated").value(1));

        // Lecturer marks appointment completed
        mockMvc.perform(post("/api/appointments/" + appointmentId + "/complete")
                        .header("Authorization", "Bearer " + lecturerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("note", "Session completed"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Cannot transition COMPLETED -> CANCELLED
        mockMvc.perform(post("/api/appointments/" + appointmentId + "/cancel")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isConflict());
    }

    @Test
    void declineAndCancelReopenFutureSlotForRebooking() throws Exception {
        LocalDate futureDate = LocalDate.now(ZoneOffset.UTC).plusDays(3);

        MvcResult slotRes = mockMvc.perform(post("/api/lecturer/slots")
                        .header("Authorization", "Bearer " + lecturerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of(
                                "date", futureDate.toString(),
                                "startTime", "14:00",
                                "endTime", "14:30"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long slotId = readJson(slotRes).get("id").asLong();

        // Student 1 books, lecturer declines -> slot reopens
        long appt1Id = readJson(mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + student1Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("slotId", slotId, "reason", "First request for feedback"))))
                .andExpect(status().isCreated())
                .andReturn()).get("id").asLong();

        mockMvc.perform(post("/api/appointments/" + appt1Id + "/decline")
                        .header("Authorization", "Bearer " + lecturerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("note", "Please book next week instead"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("DECLINED"));

        // Student 2 can now book the reopened slot
        long appt2Id = readJson(mockMvc.perform(post("/api/appointments")
                        .header("Authorization", "Bearer " + student2Token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("slotId", slotId, "reason", "Rebooking after decline"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn()).get("id").asLong();

        // Student 2 cancels -> slot reopens again
        mockMvc.perform(post("/api/appointments/" + appt2Id + "/cancel")
                        .header("Authorization", "Bearer " + student2Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        mockMvc.perform(get("/api/lecturers/" + lecturerId + "/slots")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));
    }

    @Test
    void batchSlotsDashboardsAndAdminControlsWorkWithRbac() throws Exception {
        LocalDate futureDate = LocalDate.now(ZoneOffset.UTC).plusDays(4);

        // Batch create 4 slots (09:00-11:00 in 30m increments for 1 week)
        mockMvc.perform(post("/api/lecturer/slots/batch")
                        .header("Authorization", "Bearer " + lecturerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of(
                                "date", futureDate.toString(),
                                "startTime", "09:00",
                                "endTime", "11:00",
                                "durationMinutes", 30,
                                "weeks", 1
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.createdCount").value(4))
                .andExpect(jsonPath("$.skippedCount").value(0));

        // RBAC: student cannot access admin or lecturer routes
        mockMvc.perform(get("/api/admin/users").header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isForbidden());
        mockMvc.perform(get("/api/lecturer/slots").header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isForbidden());

        // Dashboards respond for their respective roles
        mockMvc.perform(get("/api/dashboard/student").header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.featuredLecturers.length()").value(1));
        mockMvc.perform(get("/api/dashboard/lecturer").header("Authorization", "Bearer " + lecturerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openFutureSlots").value(4));
        mockMvc.perform(get("/api/dashboard/admin").header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").value(4));

        // Admin disables self-registration -> new registration returns 403
        mockMvc.perform(put("/api/admin/settings")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("allowSelfRegistration", false))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.allowSelfRegistration").value(false));

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of(
                                "fullName", "Blocked Student",
                                "email", "blocked@test.edu",
                                "password", "Password123!",
                                "role", "STUDENT"
                        ))))
                .andExpect(status().isForbidden());

        // Admin creates user directly while self-registration is disabled
        MvcResult createdUser = mockMvc.perform(post("/api/admin/users")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of(
                                "fullName", "Managed Student",
                                "email", "managed@test.edu",
                                "password", "Password123!",
                                "role", "STUDENT"
                        ))))
                .andExpect(status().isCreated())
                .andReturn();
        long managedId = readJson(createdUser).get("id").asLong();

        // Admin deactivates the user -> login fails with 403
        mockMvc.perform(patch("/api/admin/users/" + managedId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("status", "INACTIVE"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("INACTIVE"));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", "managed@test.edu", "password", "Password123!"))))
                .andExpect(status().isForbidden());

        // Audit logs recorded actions
        MvcResult auditRes = mockMvc.perform(get("/api/admin/audit")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        assertThat(readJson(auditRes).size()).isGreaterThan(3);
    }

    private JsonNode registerUser(
            String fullName,
            String email,
            String password,
            String role,
            String department,
            String office
    ) throws Exception {
        java.util.HashMap<String, Object> body = new java.util.HashMap<>();
        body.put("fullName", fullName);
        body.put("email", email);
        body.put("password", password);
        body.put("role", role);
        if (department != null) {
            body.put("department", department);
        }
        if (office != null) {
            body.put("office", office);
        }
        MvcResult res = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(body)))
                .andExpect(status().isCreated())
                .andReturn();
        return readJson(res);
    }

    private String loginAndGetToken(String email, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", password))))
                .andExpect(status().isOk())
                .andReturn();
        return readJson(res).get("accessToken").asText();
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }

    private JsonNode readJson(MvcResult res) throws Exception {
        return objectMapper.readTree(res.getResponse().getContentAsString());
    }
}
