package com.cinemas.service;

import com.cinemas.dtorequest.NotificationRequest;
import com.cinemas.dtoresponse.NotificationResponse;
import com.cinemas.enums.UserRole;
import com.cinemas.exception.ForBiddenException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Notification;
import com.cinemas.repository.NotificationRepository;
import com.cinemas.repository.ProfileRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class NotificationService {
    private final NotificationRepository notifications;
    private final ProfileRepository profiles;

    public NotificationService(NotificationRepository notifications, ProfileRepository profiles) {
        this.notifications = notifications;
        this.profiles = profiles;
    }

    public Page<NotificationResponse> list(String userId, int page, int size, boolean unreadOnly) {
        UUID id = UUID.fromString(userId);
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        var results = unreadOnly
                ? notifications.findByUser_IdAndReadFalseOrderByCreatedAtDesc(id, pageable)
                : notifications.findByUser_IdOrderByCreatedAtDesc(id, pageable);
        return results.map(NotificationResponse::from);
    }

    public long unreadCount(String userId) {
        return notifications.countByUser_IdAndReadFalse(UUID.fromString(userId));
    }

    @Transactional
    public NotificationResponse markRead(String userId, Long id) {
        var value = notifications.findByIdAndUser_Id(id, UUID.fromString(userId))
                .orElseThrow(() -> new NotFoundException("Notification not found"));
        value.setRead(true);
        return NotificationResponse.from(notifications.save(value));
    }

    @Transactional
    public void deleteOwn(String userId, Long id) {
        if (notifications.findByIdAndUser_Id(id, UUID.fromString(userId)).isEmpty()) {
            throw new NotFoundException("Notification not found");
        }
        notifications.deleteByIdAndUser_Id(id, UUID.fromString(userId));
    }

    @Transactional
    public NotificationResponse send(String actorId, NotificationRequest request) {
        var actor = profiles.findById(UUID.fromString(actorId))
                .orElseThrow(() -> new NotFoundException("Profile not found"));
        if (actor.getRole() != UserRole.admin && actor.getRole() != UserRole.moderator) {
            throw new ForBiddenException("Only staff can send notifications");
        }
        var recipient = profiles.findById(request.userId())
                .orElseThrow(() -> new NotFoundException("Recipient profile not found"));
        var value = new Notification();
        value.setUser(recipient);
        value.setTitle(request.title().trim());
        value.setBody(trimToNull(request.body()));
        value.setLink(trimToNull(request.link()));
        return NotificationResponse.from(notifications.save(value));
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
