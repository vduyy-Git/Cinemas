package com.cinemas.controller;

import com.cinemas.dtorequest.WatchProgressRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.WatchHistoryResponse;
import com.cinemas.service.WatchHistoryService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/me/watch-history")
public class WatchHistoryController {
    private final WatchHistoryService service;

    public WatchHistoryController(WatchHistoryService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<WatchHistoryResponse>> list(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success(service.list(jwt.getSubject()));
    }

    @PutMapping
    public ApiResponse<WatchHistoryResponse> save(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody WatchProgressRequest request) {
        return ApiResponse.success(service.save(jwt.getSubject(), request));
    }

    @DeleteMapping("/{movieSlug}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable String movieSlug) {
        service.delete(jwt.getSubject(), movieSlug);
        return ApiResponse.success("Watch history removed");
    }
}
