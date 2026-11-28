package com.cinemas.controller;

import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtorequest.RatingRequest;
import com.cinemas.service.RatingService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/me/ratings")
public class RatingController {
    private final RatingService service;
    public RatingController(RatingService service) { this.service=service; }
    @PutMapping("/{movieId}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rate(@AuthenticationPrincipal Jwt jwt,@PathVariable Long movieId,@Valid @RequestBody RatingRequest request) {
        service.rate(UUID.fromString(jwt.getSubject()),movieId,request.score());
    }
}
