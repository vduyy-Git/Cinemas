package com.cinemas.dtoresponse;

import com.cinemas.model.Notification;
import java.time.OffsetDateTime;

public record NotificationResponse(
        Long id,
        String movieSlug,
        String title,
        String body,
        String link,
        boolean active,
        OffsetDateTime createdAt) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getMovieSlug(),
                n.getTitle(),
                n.getBody(),
                n.getLink(),
                n.isActive(),
                n.getCreatedAt());
    }
}