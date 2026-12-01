package com.cinemas.controller;

import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.service.CommentLikeService;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/comments/{commentId}/likes")
public class CommentLikeController {
    private final CommentLikeService service;

    public CommentLikeController(CommentLikeService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<Long> count(@PathVariable Long commentId) {
        return ApiResponse.success(service.count(commentId));
    }

    @GetMapping("/me")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Boolean> isLiked(@AuthenticationPrincipal Jwt jwt, @PathVariable Long commentId) {
        return ApiResponse.success(service.isLiked(jwt.getSubject(), commentId));
    }

    @PutMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> like(@AuthenticationPrincipal Jwt jwt, @PathVariable Long commentId) {
        service.like(jwt.getSubject(), commentId);
        return ApiResponse.success("Comment liked");
    }

    @DeleteMapping
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> unlike(@AuthenticationPrincipal Jwt jwt, @PathVariable Long commentId) {
        service.unlike(jwt.getSubject(), commentId);
        return ApiResponse.success("Comment unliked");
    }
}
