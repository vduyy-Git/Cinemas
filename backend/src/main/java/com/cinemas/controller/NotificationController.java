package com.cinemas.controller;

import com.cinemas.dtorequest.NotificationRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.NotificationResponse;
import com.cinemas.service.NotificationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class NotificationController {
    private final NotificationService service;

    public NotificationController(NotificationService service) {
        this.service = service;
    }

    // Public: Hiển thị trên đầu khung bình luận của từng phim
    @GetMapping("/notifications/public")
    public ApiResponse<List<NotificationResponse>> listPublic(@RequestParam(required = false) String movieSlug) {
        return ApiResponse.success(service.listActiveForMovie(movieSlug));
    }

    // Admin: Xem toàn bộ danh sách thông báo đã đăng
    @GetMapping("/admin/notifications")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<List<NotificationResponse>> listAdmin() {
        return ApiResponse.success(service.listAllForAdmin());
    }

    // Admin: Đăng thông báo mới
    @PostMapping("/admin/notifications")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<NotificationResponse> send(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody NotificationRequest request) {
        return ApiResponse.success("Đã đăng thông báo", service.send(jwt.getSubject(), request));
    }

    // Admin: Ẩn / Hiện thông báo
    @PatchMapping("/admin/notifications/{id}/toggle")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<NotificationResponse> toggle(@PathVariable Long id) {
        return ApiResponse.success(service.toggleActive(id));
    }

    // Admin: Xóa thông báo
    @DeleteMapping("/admin/notifications/{id}")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.success("Đã xóa thông báo");
    }
}