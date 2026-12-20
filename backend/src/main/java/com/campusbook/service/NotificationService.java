package com.campusbook.service;

import com.campusbook.domain.Notification;
import com.campusbook.dto.NotificationDto;
import com.campusbook.dto.NotificationListResponse;
import com.campusbook.exception.ApiException;
import com.campusbook.repository.NotificationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public NotificationListResponse listForUser(Long userId) {
        List<NotificationDto> items = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(NotificationDto::from)
                .toList();
        long unread = notificationRepository.countByUserIdAndReadFalse(userId);
        return new NotificationListResponse(unread, items);
    }

    @Transactional
    public NotificationDto markRead(Long userId, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> ApiException.notFound("Notification not found."));
        if (!notification.getUser().getId().equals(userId)) {
            throw ApiException.forbidden("You cannot modify another user's notification.");
        }
        if (!notification.isRead()) {
            notification.setRead(true);
            notification = notificationRepository.save(notification);
        }
        return NotificationDto.from(notification);
    }

    @Transactional
    public int markAllRead(Long userId) {
        return notificationRepository.markAllReadByUserId(userId);
    }
}
