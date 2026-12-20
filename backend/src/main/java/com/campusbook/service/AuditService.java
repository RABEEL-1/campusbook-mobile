package com.campusbook.service;

import com.campusbook.domain.AuditLog;
import com.campusbook.domain.User;
import com.campusbook.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(User actor, String action, String entityType, Long entityId, String details) {
        String safeAction = truncate(action, 80);
        String safeEntityType = truncate(entityType, 60);
        String safeDetails = truncate(details == null ? "" : details, 500);
        auditLogRepository.save(new AuditLog(actor, safeAction, safeEntityType, entityId, safeDetails));
    }

    private String truncate(String value, int maxLen) {
        if (value == null) {
            return "";
        }
        return value.length() <= maxLen ? value : value.substring(0, maxLen);
    }
}
