package com.cinemas.controller;

import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.ProfileResponse;
import com.cinemas.dtorequest.ProfileRequest;
import com.cinemas.service.ProfileService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/me/profile")
@Validated
public class ProfileController {
    private final ProfileService service;
    public ProfileController(ProfileService service) { this.service=service; }
    @GetMapping public ApiResponse<ProfileResponse> get(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success(service.get(UUID.fromString(jwt.getSubject())));
    }
    @PatchMapping public ApiResponse<ProfileResponse> update(@AuthenticationPrincipal Jwt jwt,@Valid @RequestBody ProfileRequest request) {
        return ApiResponse.success("Profile updated",service.update(UUID.fromString(jwt.getSubject()),request));
    }
}
