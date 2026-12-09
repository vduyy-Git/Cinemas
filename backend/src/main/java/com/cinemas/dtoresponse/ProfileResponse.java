package com.cinemas.dtoresponse;

import com.cinemas.enums.UserRole;
import com.cinemas.model.Profile;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ProfileResponse(
        UUID id,
        String username,
        String displayName,
        String avatarUrl,
        UserRole role,
        boolean banned,
        OffsetDateTime vipExpiresAt,
        boolean vip,
        OffsetDateTime createdAt) {
    public static ProfileResponse from(Profile p) {
        return new ProfileResponse(
                p.getId(),
                p.getUsername(),
                p.getDisplayName(),
                p.getAvatarUrl(),
                p.getRole(),
                p.isBanned(),
                p.getVipExpiresAt(),
                p.isVipActive(),
                p.getCreatedAt());
    }
}