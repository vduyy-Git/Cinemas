package com.cinemas.controller;

import com.cinemas.dtorequest.VipMovieRequest;
import com.cinemas.dtoresponse.*;
import com.cinemas.service.VipService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class VipController {
    private final VipService vipService;

    public VipController(VipService vipService) {
        this.vipService = vipService;
    }

    // Public: Danh sách tất cả phim VIP để gắn badge VIP ngoài trang chủ
    @GetMapping("/vip/movies")
    public ApiResponse<List<VipMovieResponse>> listVipMovies() {
        return ApiResponse.success(vipService.listVipMovies());
    }

    // Public (kèm JWT nếu đã login): Kiểm tra user có được xem phim này không
    @GetMapping("/vip/check/{movieSlug}")
    public ApiResponse<VipAccessResponse> checkAccess(
            @PathVariable String movieSlug,
            @AuthenticationPrincipal Jwt jwt) {
        String userId = jwt != null ? jwt.getSubject() : null;
        return ApiResponse.success(vipService.checkMovieAccess(movieSlug, userId));
    }

    // User: Kích hoạt / gia hạn gói VIP 0đ (30 ngày)
    @PostMapping("/me/vip/subscribe")
    public ApiResponse<ProfileResponse> subscribe(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success("Kích hoạt gói VIP 30 ngày thành công!",
                vipService.subscribeFreeVip(jwt.getSubject()));
    }

    // User: Xem lịch sử kích hoạt VIP
    @GetMapping("/me/vip/subscriptions")
    public ApiResponse<List<VipSubscriptionResponse>> mySubscriptions(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success(vipService.mySubscriptions(jwt.getSubject()));
    }

    // Admin: Thêm phim VIP
    @PostMapping("/admin/vip/movies")
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<VipMovieResponse> addVipMovie(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody VipMovieRequest request) {
        return ApiResponse.success("Đã thêm phim vào danh sách VIP", vipService.addVipMovie(jwt.getSubject(), request));
    }

    // Admin: Gỡ phim khỏi danh sách VIP
    @DeleteMapping("/admin/vip/movies/{id}")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Void> removeVipMovie(@PathVariable Long id) {
        vipService.removeVipMovie(id);
        return ApiResponse.success("Đã gỡ phim khỏi danh sách VIP");
    }
}