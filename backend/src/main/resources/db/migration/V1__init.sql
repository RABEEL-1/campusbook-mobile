CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(180) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL,
    CONSTRAINT ck_users_role CHECK (role IN ('STUDENT', 'LECTURER', 'ADMIN')),
    CONSTRAINT ck_users_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
);

CREATE INDEX ix_users_email ON users (email);
CREATE INDEX ix_users_role ON users (role);
CREATE INDEX ix_users_status ON users (status);

CREATE TABLE lecturer_profiles (
    lecturer_id BIGINT PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    department VARCHAR(120) NOT NULL DEFAULT 'General Studies',
    office VARCHAR(120) NOT NULL DEFAULT 'TBA',
    biography TEXT NOT NULL DEFAULT '',
    contact_email VARCHAR(180) NOT NULL DEFAULT ''
);

CREATE INDEX ix_lecturer_profiles_department ON lecturer_profiles (department);

CREATE TABLE availability_slots (
    id BIGSERIAL PRIMARY KEY,
    lecturer_id BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    slot_status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
    created_at TIMESTAMP NOT NULL,
    CONSTRAINT ck_slot_time_order CHECK (end_time > start_time),
    CONSTRAINT ck_slot_status CHECK (slot_status IN ('AVAILABLE', 'PENDING', 'BOOKED', 'CLOSED'))
);

CREATE INDEX ix_slot_lecturer_id ON availability_slots (lecturer_id);
CREATE INDEX ix_slot_start_time ON availability_slots (start_time);
CREATE INDEX ix_slot_status ON availability_slots (slot_status);
CREATE INDEX ix_slot_lecturer_start ON availability_slots (lecturer_id, start_time);

CREATE TABLE appointments (
    id BIGSERIAL PRIMARY KEY,
    slot_id BIGINT NOT NULL REFERENCES availability_slots (id) ON DELETE RESTRICT,
    active_slot_id BIGINT UNIQUE,
    student_id BIGINT NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
    reason TEXT NOT NULL,
    decision_note TEXT NOT NULL DEFAULT '',
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP NOT NULL,
    updated_at TIMESTAMP NOT NULL,
    CONSTRAINT ck_appointment_status CHECK (status IN ('PENDING', 'APPROVED', 'DECLINED', 'CANCELLED', 'COMPLETED')),
    CONSTRAINT ck_appointment_active_slot CHECK (
        (status IN ('PENDING', 'APPROVED') AND active_slot_id = slot_id)
        OR (status IN ('DECLINED', 'CANCELLED', 'COMPLETED') AND active_slot_id IS NULL)
    )
);

CREATE INDEX ix_appointments_slot_id ON appointments (slot_id);
CREATE INDEX ix_appointments_student_id ON appointments (student_id);
CREATE INDEX ix_appointments_status ON appointments (status);

CREATE TABLE notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    appointment_id BIGINT REFERENCES appointments (id) ON DELETE SET NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL
);

CREATE INDEX ix_notifications_user_id ON notifications (user_id);
CREATE INDEX ix_notifications_appointment_id ON notifications (appointment_id);
CREATE INDEX ix_notifications_is_read ON notifications (is_read);

CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    actor_id BIGINT REFERENCES users (id) ON DELETE SET NULL,
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id BIGINT,
    details VARCHAR(500) NOT NULL DEFAULT '',
    created_at TIMESTAMP NOT NULL
);

CREATE INDEX ix_audit_logs_actor_id ON audit_logs (actor_id);
CREATE INDEX ix_audit_logs_action ON audit_logs (action);
CREATE INDEX ix_audit_logs_created_at ON audit_logs (created_at);

CREATE TABLE login_attempts (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(180) NOT NULL,
    ip_address VARCHAR(64) NOT NULL,
    attempted_at TIMESTAMP NOT NULL
);

CREATE INDEX ix_login_attempts_email ON login_attempts (email);
CREATE INDEX ix_login_attempts_ip ON login_attempts (ip_address);
CREATE INDEX ix_login_attempts_attempted_at ON login_attempts (attempted_at);

CREATE TABLE system_settings (
    setting_key VARCHAR(80) PRIMARY KEY,
    setting_value VARCHAR(255) NOT NULL,
    updated_at TIMESTAMP NOT NULL
);

INSERT INTO system_settings (setting_key, setting_value, updated_at)
VALUES ('allow_self_registration', 'true', CURRENT_TIMESTAMP);
