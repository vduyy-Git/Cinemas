package com.cinemas.controller;

import com.cinemas.dtorequest.ProfileRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.ProfileResponse;
import com.cinemas.service.ProfileService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/me/profile")
public class ProfileController {
    private final ProfileService service;

    public ProfileController(ProfileService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<ProfileResponse> get(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success(service.get(jwt.getSubject()));
    }

    @PatchMapping
    public ApiResponse<ProfileResponse> update(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ProfileRequest request) {
        return ApiResponse.success(service.update(jwt.getSubject(), request));
    }
}
