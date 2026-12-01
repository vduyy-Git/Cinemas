package com.cinemas.service;

import com.cinemas.dtorequest.ProfileRequest;
import com.cinemas.dtoresponse.ProfileResponse;
import com.cinemas.exception.NotFoundException;
import com.cinemas.repository.ProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ProfileService {
    private final ProfileRepository profiles;

    public ProfileService(ProfileRepository profiles) {
        this.profiles = profiles;
    }

    public ProfileResponse get(String userId) {
        return profiles.findById(UUID.fromString(userId)).map(ProfileResponse::from)
                .orElseThrow(() -> new NotFoundException("Profile not found"));
    }

    @Transactional
    public ProfileResponse update(String userId, ProfileRequest request) {
        var profile = profiles.findById(UUID.fromString(userId))
                .orElseThrow(() -> new NotFoundException("Profile not found"));
        if (request.displayName() != null) profile.setDisplayName(trimToNull(request.displayName()));
        if (request.avatarUrl() != null) profile.setAvatarUrl(trimToNull(request.avatarUrl()));
        return ProfileResponse.from(profiles.save(profile));
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
