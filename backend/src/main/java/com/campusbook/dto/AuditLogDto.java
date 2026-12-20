package com.campusbook.dto;

import com.campusbook.domain.AuditLog;

import java.time.LocalDateTime;

public record AuditLogDto(
        Long id,
        Long actorId,
        String actorName,
        String actorRole,
        String action,
        String entityType,
        Long entityId,
        String details,
        LocalDateTime createdAt
) {
    public static AuditLogDto from(AuditLog log) {
        return new AuditLogDto(
                log.getId(),
                log.getActor() != null ? log.getActor().getId() : null,
                log.getActor() != null ? log.getActor().getFullName() : "System",
                log.getActor() != null ? log.getActor().getRole().name() : "SYSTEM",
                log.getAction(),
                log.getEntityType(),
                log.getEntityId(),
                log.getDetails(),
                log.getCreatedAt()
        );
    }
}
