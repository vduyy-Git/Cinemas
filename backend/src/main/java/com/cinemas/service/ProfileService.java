package com.cinemas.service;

import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.ProfileRequest;
import com.cinemas.dtoresponse.ProfileResponse;
import com.cinemas.exception.NotFoundException;
import com.cinemas.repository.ProfileRepository;

@Service
@Transactional(readOnly = true)
public class ProfileService {
    private final ProfileRepository profiles;
    public ProfileService(ProfileRepository profiles) { this.profiles=profiles; }
    public ProfileResponse get(UUID userId) {
        return profiles.findById(userId).map(ProfileResponse::from).orElseThrow(() -> new NotFoundException("Profile not found"));
    }
    @Transactional public ProfileResponse update(UUID userId, ProfileRequest request) {
        var profile=profiles.findById(userId).orElseThrow(() -> new NotFoundException("Profile not found"));
        if (request.displayName() != null) profile.setDisplayName(request.displayName().trim());
        if (request.avatarUrl() != null) profile.setAvatarUrl(request.avatarUrl().trim());
        return ProfileResponse.from(profiles.save(profile));
    }
}
