package com.campusbook.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.MapsId;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "lecturer_profiles")
public class LecturerProfile {

    @Id
    @Column(name = "lecturer_id")
    private Long lecturerId;

    @OneToOne(fetch = FetchType.LAZY)
    @MapsId
    @JoinColumn(name = "lecturer_id")
    private User user;

    @Column(nullable = false, length = 120)
    private String department = "General Studies";

    @Column(nullable = false, length = 120)
    private String office = "TBA";

    @Column(nullable = false, columnDefinition = "TEXT")
    private String biography = "";

    @Column(name = "contact_email", nullable = false, length = 180)
    private String contactEmail = "";

    public LecturerProfile() {
    }

    public LecturerProfile(User user, String department, String office, String biography, String contactEmail) {
        this.user = user;
        this.department = department;
        this.office = office;
        this.biography = biography != null ? biography : "";
        this.contactEmail = contactEmail != null ? contactEmail : "";
    }

    public Long getLecturerId() {
        return lecturerId;
    }

    public void setLecturerId(Long lecturerId) {
        this.lecturerId = lecturerId;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getOffice() {
        return office;
    }

    public void setOffice(String office) {
        this.office = office;
    }

    public String getBiography() {
        return biography;
    }

    public void setBiography(String biography) {
        this.biography = biography;
    }

    public String getContactEmail() {
        return contactEmail;
    }

    public void setContactEmail(String contactEmail) {
        this.contactEmail = contactEmail;
    }
}
