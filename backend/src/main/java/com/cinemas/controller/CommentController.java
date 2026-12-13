package com.cinemas.controller;

import com.cinemas.dtorequest.CommentRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.CommentResponse;
import com.cinemas.service.CommentService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
public class CommentController {
    private final CommentService service;

    public CommentController(CommentService service) {
        this.service = service;
    }

    @GetMapping("/movies/{movieSlug}/comments")
    public ApiResponse<Page<CommentResponse>> list(@PathVariable String movieSlug,
            @RequestParam(required = false) String episodeSlug,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(service.list(movieSlug, episodeSlug, page, size));
    }

    @GetMapping("/comments/{parentId}/replies")
    public ApiResponse<Page<CommentResponse>> replies(@PathVariable Long parentId,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(service.replies(parentId, page, size));
    }

    @PostMapping("/movies/{movieSlug}/comments")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<CommentResponse> create(@AuthenticationPrincipal Jwt jwt, @PathVariable String movieSlug,
            @Valid @RequestBody CommentRequest request) {
        return ApiResponse.success("Comment created", service.create(jwt.getSubject(), movieSlug, request));
    }

    @DeleteMapping("/comments/{id}")
    @PreAuthorize("isAuthenticated()")
    public ApiResponse<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.delete(jwt.getSubject(), id);
        return ApiResponse.success("Comment deleted");
    }

    @PostMapping("/comments/{id}/ban-user")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Void> banUser(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.banAuthor(jwt.getSubject(), id);
        return ApiResponse.success("Commenting has been blocked");
    }
}
