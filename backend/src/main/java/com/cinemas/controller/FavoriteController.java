package com.cinemas.controller;

import com.cinemas.dtorequest.FavoriteRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.FavoriteResponse;
import com.cinemas.service.FavoriteService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/me/favorites")
public class FavoriteController {
    private final FavoriteService service;

    public FavoriteController(FavoriteService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<FavoriteResponse>> list(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success(service.list(jwt.getSubject()));
    }

    @PostMapping("/{movieSlug}")
    public ApiResponse<FavoriteResponse> add(@AuthenticationPrincipal Jwt jwt, @PathVariable String movieSlug,
            @Valid @RequestBody FavoriteRequest request) {
        return ApiResponse.success("Favorite saved", service.add(jwt.getSubject(), movieSlug,
                request.movieTitle(), request.posterUrl(), request.releaseYear()));
    }

    @DeleteMapping("/{movieSlug}")
    public ApiResponse<Void> remove(@AuthenticationPrincipal Jwt jwt, @PathVariable String movieSlug) {
        service.remove(jwt.getSubject(), movieSlug);
        return ApiResponse.success("Favorite removed");
    }
}
