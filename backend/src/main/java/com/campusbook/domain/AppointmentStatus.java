package com.campusbook.domain;

import java.util.EnumSet;
import java.util.Set;

public enum AppointmentStatus {
    PENDING,
    APPROVED,
    DECLINED,
    CANCELLED,
    COMPLETED;

    public Set<AppointmentStatus> allowedNextStatuses() {
        return switch (this) {
            case PENDING -> EnumSet.of(APPROVED, DECLINED, CANCELLED);
            case APPROVED -> EnumSet.of(COMPLETED, CANCELLED);
            case DECLINED, CANCELLED, COMPLETED -> EnumSet.noneOf(AppointmentStatus.class);
        };
    }

    public boolean canTransitionTo(AppointmentStatus target) {
        return target != null && allowedNextStatuses().contains(target);
    }

    public boolean isActive() {
        return this == PENDING || this == APPROVED;
    }
}
