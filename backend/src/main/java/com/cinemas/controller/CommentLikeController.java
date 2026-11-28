package com.cinemas.controller;

import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.service.CommentLikeService;

@RestController
@RequestMapping("/movies/{movieId}/comments/{commentId}/likes")
public class CommentLikeController {
    private final CommentLikeService service;
    public CommentLikeController(CommentLikeService service) { this.service=service; }
    @GetMapping public ApiResponse<Long> count(@PathVariable Long movieId,@PathVariable Long commentId) {
        return ApiResponse.success(service.count(movieId, commentId));
    }
    @PutMapping @ResponseStatus(HttpStatus.NO_CONTENT)
    public void like(@AuthenticationPrincipal Jwt jwt,@PathVariable Long movieId,@PathVariable Long commentId) {
        service.like(UUID.fromString(jwt.getSubject()),movieId,commentId);
    }
    @DeleteMapping @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unlike(@AuthenticationPrincipal Jwt jwt,@PathVariable Long movieId,@PathVariable Long commentId) {
        service.unlike(UUID.fromString(jwt.getSubject()),movieId,commentId);
    }
}
