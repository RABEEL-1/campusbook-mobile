package com.campusbook.config;

import com.campusbook.domain.Appointment;
import com.campusbook.domain.AppointmentStatus;
import com.campusbook.domain.AuditLog;
import com.campusbook.domain.AvailabilitySlot;
import com.campusbook.domain.LecturerProfile;
import com.campusbook.domain.Notification;
import com.campusbook.domain.Role;
import com.campusbook.domain.SlotStatus;
import com.campusbook.domain.User;
import com.campusbook.domain.UserStatus;
import com.campusbook.repository.AppointmentRepository;
import com.campusbook.repository.AuditLogRepository;
import com.campusbook.repository.AvailabilitySlotRepository;
import com.campusbook.repository.LecturerProfileRepository;
import com.campusbook.repository.NotificationRepository;
import com.campusbook.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final LecturerProfileRepository lecturerProfileRepository;
    private final AvailabilitySlotRepository slotRepository;
    private final AppointmentRepository appointmentRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(
            UserRepository userRepository,
            LecturerProfileRepository lecturerProfileRepository,
            AvailabilitySlotRepository slotRepository,
            AppointmentRepository appointmentRepository,
            NotificationRepository notificationRepository,
            AuditLogRepository auditLogRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.lecturerProfileRepository = lecturerProfileRepository;
        this.slotRepository = slotRepository;
        this.appointmentRepository = appointmentRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        String defaultHash = passwordEncoder.encode("Password123!");

        User admin = userRepository.save(new User(
                "System Administrator",
                "admin@university.edu",
                defaultHash,
                Role.ADMIN,
                UserStatus.ACTIVE
        ));

        User drMensah = createLecturer(
                "Dr. Kwame Mensah",
                "k.mensah@university.edu",
                defaultHash,
                "Computer Science",
                "CS Building, Room 312",
                "Distributed systems, software engineering, and final-year project supervision."
        );
        User drOsei = createLecturer(
                "Dr. Abena Osei",
                "a.osei@university.edu",
                defaultHash,
                "Data Science",
                "Innovation Hub, Room 204",
                "Machine learning foundations, applied statistics, and undergraduate research advising."
        );
        User profBoateng = createLecturer(
                "Prof. Daniel Boateng",
                "d.boateng@university.edu",
                defaultHash,
                "Electrical Engineering",
                "Engineering Block B, Room 118",
                "Embedded systems, digital logic, and hardware lab consultations."
        );
        User drAmankwah = createLecturer(
                "Dr. Clara Amankwah",
                "c.amankwah@university.edu",
                defaultHash,
                "Business Administration",
                "School of Management, Room 405",
                "Operations strategy, entrepreneurship mentorship, and internship reviews."
        );

        User studentAma = userRepository.save(new User(
                "Ama Serwaa",
                "ama.serwaa@student.edu",
                defaultHash,
                Role.STUDENT,
                UserStatus.ACTIVE
        ));
        User studentKofi = userRepository.save(new User(
                "Kofi Adjei",
                "kofi.adjei@student.edu",
                defaultHash,
                Role.STUDENT,
                UserStatus.ACTIVE
        ));
        User studentZainab = userRepository.save(new User(
                "Zainab Ibrahim",
                "zainab.ibrahim@student.edu",
                defaultHash,
                Role.STUDENT,
                UserStatus.ACTIVE
        ));

        LocalDate tomorrow = LocalDate.now(ZoneOffset.UTC).plusDays(1);
        List<AvailabilitySlot> mensahSlots = seedWeekdaySlots(drMensah, tomorrow, LocalTime.of(9, 0), 4);
        List<AvailabilitySlot> oseiSlots = seedWeekdaySlots(drOsei, tomorrow, LocalTime.of(10, 0), 4);
        seedWeekdaySlots(profBoateng, tomorrow, LocalTime.of(13, 0), 3);
        seedWeekdaySlots(drAmankwah, tomorrow.plusDays(1), LocalTime.of(11, 0), 3);

        // Approved upcoming booking for Ama with Dr. Mensah
        AvailabilitySlot bookedSlot = mensahSlots.get(0);
        bookedSlot.setSlotStatus(SlotStatus.BOOKED);
        slotRepository.save(bookedSlot);
        Appointment approved = appointmentRepository.save(new Appointment(
                bookedSlot,
                studentAma,
                "Reviewing architecture diagram and REST API endpoints for my capstone project.",
                AppointmentStatus.APPROVED
        ));
        approved.setDecisionNote("Please bring your latest sequence diagram.");
        appointmentRepository.save(approved);

        // Pending request from Kofi with Dr. Mensah
        AvailabilitySlot pendingSlot = mensahSlots.get(1);
        pendingSlot.setSlotStatus(SlotStatus.PENDING);
        slotRepository.save(pendingSlot);
        Appointment pending1 = appointmentRepository.save(new Appointment(
                pendingSlot,
                studentKofi,
                "Clarification on database indexing and transaction isolation for Assignment 3.",
                AppointmentStatus.PENDING
        ));

        // Pending request from Zainab with Dr. Osei
        AvailabilitySlot oseiPendingSlot = oseiSlots.get(0);
        oseiPendingSlot.setSlotStatus(SlotStatus.PENDING);
        slotRepository.save(oseiPendingSlot);
        Appointment pending2 = appointmentRepository.save(new Appointment(
                oseiPendingSlot,
                studentZainab,
                "Discussing dataset cleaning strategy for the regression coursework.",
                AppointmentStatus.PENDING
        ));

        // Completed historical appointment
        LocalDateTime pastStart = LocalDateTime.now(ZoneOffset.UTC).minusDays(3).withHour(14).withMinute(0).withSecond(0).withNano(0);
        AvailabilitySlot pastSlot = slotRepository.save(new AvailabilitySlot(
                drOsei,
                pastStart,
                pastStart.plusMinutes(30),
                SlotStatus.CLOSED
        ));
        Appointment completed = appointmentRepository.save(new Appointment(
                pastSlot,
                studentAma,
                "Initial proposal feedback for semester research seminar.",
                AppointmentStatus.COMPLETED
        ));
        completed.setDecisionNote("Great progress; ready to begin data collection.");
        appointmentRepository.save(completed);

        notificationRepository.save(new Notification(
                studentAma,
                approved,
                "Dr. Kwame Mensah approved your appointment for tomorrow at 09:00."
        ));
        notificationRepository.save(new Notification(
                drMensah,
                pending1,
                "Kofi Adjei requested an appointment for tomorrow at 09:30."
        ));
        notificationRepository.save(new Notification(
                drOsei,
                pending2,
                "Zainab Ibrahim requested an appointment for tomorrow at 10:00."
        ));

        auditLogRepository.save(new AuditLog(admin, "system.seeded", "system", null,
                "Initialized sample lecturers, students, availability slots, and appointments."));
    }

    private User createLecturer(
            String fullName,
            String email,
            String passwordHash,
            String department,
            String office,
            String bio
    ) {
        User lecturer = userRepository.save(new User(fullName, email, passwordHash, Role.LECTURER, UserStatus.ACTIVE));
        lecturerProfileRepository.save(new LecturerProfile(lecturer, department, office, bio, email));
        return lecturer;
    }

    private List<AvailabilitySlot> seedWeekdaySlots(User lecturer, LocalDate startDate, LocalTime firstStart, int slotsPerDay) {
        List<AvailabilitySlot> created = new ArrayList<>();
        for (int dayOffset = 0; dayOffset < 5; dayOffset++) {
            LocalDate day = startDate.plusDays(dayOffset);
            LocalTime cursor = firstStart;
            for (int i = 0; i < slotsPerDay; i++) {
                LocalDateTime start = LocalDateTime.of(day, cursor);
                LocalDateTime end = start.plusMinutes(30);
                created.add(slotRepository.save(new AvailabilitySlot(lecturer, start, end, SlotStatus.AVAILABLE)));
                cursor = cursor.plusMinutes(30);
            }
        }
        return created;
    }
}
