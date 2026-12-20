package com.campusbook.service;

import com.campusbook.domain.SystemSetting;
import com.campusbook.domain.User;
import com.campusbook.repository.SystemSettingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class SystemSettingsService {

    private final SystemSettingRepository systemSettingRepository;
    private final AuditService auditService;

    public SystemSettingsService(SystemSettingRepository systemSettingRepository, AuditService auditService) {
        this.systemSettingRepository = systemSettingRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public boolean isSelfRegistrationAllowed() {
        return systemSettingRepository.findById(SystemSetting.ALLOW_SELF_REGISTRATION)
                .map(s -> Boolean.parseBoolean(s.getValue()))
                .orElse(true);
    }

    @Transactional
    public boolean setSelfRegistrationAllowed(boolean allowed, User actor) {
        SystemSetting setting = systemSettingRepository.findById(SystemSetting.ALLOW_SELF_REGISTRATION)
                .orElseGet(() -> new SystemSetting(SystemSetting.ALLOW_SELF_REGISTRATION, String.valueOf(allowed)));
        setting.setValue(String.valueOf(allowed));
        systemSettingRepository.save(setting);
        auditService.log(
                actor,
                "admin.settings_updated",
                "system_setting",
                null,
                "Set allow_self_registration=" + allowed
        );
        return allowed;
    }
}
