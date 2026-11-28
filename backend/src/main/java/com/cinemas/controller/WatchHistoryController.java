package com.cinemas.controller;

import java.util.List;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.WatchHistoryResponse;
import com.cinemas.dtorequest.WatchProgressRequest;
import com.cinemas.service.WatchHistoryService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/me/watch-history")
@Validated
public class WatchHistoryController {
    private final WatchHistoryService service;
    public WatchHistoryController(WatchHistoryService service) { this.service=service; }
    @GetMapping public ApiResponse<List<WatchHistoryResponse>> list(@AuthenticationPrincipal Jwt jwt) { return ApiResponse.success(service.list(userId(jwt))); }
    @PutMapping("/{episodeId}") public ApiResponse<WatchHistoryResponse> save(@AuthenticationPrincipal Jwt jwt,@PathVariable Long episodeId,@Valid @RequestBody WatchProgressRequest request) { return ApiResponse.success(service.save(userId(jwt),episodeId,request)); }
    private UUID userId(Jwt jwt) { return UUID.fromString(jwt.getSubject()); }
}
