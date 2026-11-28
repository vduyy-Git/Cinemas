package com.cinemas.controller;

import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.MovieResponse;
import com.cinemas.service.FavoriteService;

@RestController
@RequestMapping("/me/favorites")
public class FavoriteController {
    private final FavoriteService service;
    public FavoriteController(FavoriteService service) { this.service=service; }
    @GetMapping public ApiResponse<List<MovieResponse>> list(@AuthenticationPrincipal Jwt jwt) { return ApiResponse.success(service.list(userId(jwt))); }
    @PostMapping("/{movieId}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void add(@AuthenticationPrincipal Jwt jwt,@PathVariable Long movieId) { service.add(userId(jwt),movieId); }
    @DeleteMapping("/{movieId}") @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(@AuthenticationPrincipal Jwt jwt,@PathVariable Long movieId) { service.remove(userId(jwt),movieId); }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
