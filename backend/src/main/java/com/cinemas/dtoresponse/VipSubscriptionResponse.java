package com.cinemas.dtoresponse;

import com.cinemas.model.VipSubscription;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record VipSubscriptionResponse(
        Long id,
        String planName,
        BigDecimal price,
        int durationDays,
        String status,
        OffsetDateTime startsAt,
        OffsetDateTime expiresAt,
        OffsetDateTime createdAt) {
    public static VipSubscriptionResponse from(VipSubscription s) {
        return new VipSubscriptionResponse(
                s.getId(),
                s.getPlanName(),
                s.getPrice(),
                s.getDurationDays(),
                s.getStatus(),
                s.getStartsAt(),
                s.getExpiresAt(),
                s.getCreatedAt());
    }
}