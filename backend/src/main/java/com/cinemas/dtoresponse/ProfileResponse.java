package com.cinemas.dtoresponse;

import java.time.OffsetDateTime;
import java.util.UUID;
import com.cinemas.model.Profile;

public record ProfileResponse(UUID id, String username, String displayName, String avatarUrl,
        String role, boolean banned, OffsetDateTime createdAt) {
    public static ProfileResponse from(Profile value) {
        return new ProfileResponse(value.getId(), value.getUsername(), value.getDisplayName(), value.getAvatarUrl(),
                value.getRole().name(), value.isBanned(), value.getCreatedAt());
    }
}
