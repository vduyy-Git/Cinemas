package com.cinemas.controller;

import com.cinemas.dtorequest.RatingRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.RatingResponse;
import com.cinemas.service.RatingService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/movies/{movieSlug}/rating")
public class RatingController {
    private final RatingService service;

    public RatingController(RatingService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<RatingResponse> summary(@PathVariable String movieSlug) {
        return ApiResponse.success(service.summary(movieSlug));
    }

    @PutMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<RatingResponse> rate(@AuthenticationPrincipal Jwt jwt, @PathVariable String movieSlug,
            @Valid @RequestBody RatingRequest request) {
        return ApiResponse.success("Rating saved", service.rate(jwt.getSubject(), movieSlug, request.score()));
    }
}
