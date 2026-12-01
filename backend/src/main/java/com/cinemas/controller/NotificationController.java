package com.cinemas.controller;

import com.cinemas.dtorequest.NotificationRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.NotificationResponse;
import com.cinemas.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class NotificationController {
    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    @GetMapping("/me/notifications")
    public ApiResponse<Page<NotificationResponse>> list(@AuthenticationPrincipal Jwt jwt,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "false") boolean unreadOnly) {
        return ApiResponse.success(service.list(jwt.getSubject(), page, size, unreadOnly));
    }

    @GetMapping("/me/notifications/unread-count")
    public ApiResponse<Long> unreadCount(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success(service.unreadCount(jwt.getSubject()));
    }

    @PatchMapping("/me/notifications/{id}/read")
    public ApiResponse<NotificationResponse> markRead(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        return ApiResponse.success(service.markRead(jwt.getSubject(), id));
    }

    @DeleteMapping("/me/notifications/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.deleteOwn(jwt.getSubject(), id);
        return ApiResponse.success("Notification deleted");
    }

    @PostMapping("/admin/notifications")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<NotificationResponse> send(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody NotificationRequest request) {
        return ApiResponse.success("Notification sent", service.send(jwt.getSubject(), request));
    }
}
