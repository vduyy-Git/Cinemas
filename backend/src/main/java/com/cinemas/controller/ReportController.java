package com.cinemas.controller;

import com.cinemas.dtorequest.ReportRequest;
import com.cinemas.dtorequest.ReportStatusRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.ReportResponse;
import com.cinemas.enums.ReportStatus;
import com.cinemas.service.ReportService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/reports")
public class ReportController {
    private final ReportService service;

    public ReportController(ReportService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<ReportResponse> create(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ReportRequest request) {
        return ApiResponse.success("Report submitted", service.create(jwt.getSubject(), request));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Page<ReportResponse>> list(@RequestParam(required = false) ReportStatus status,
            @RequestParam(defaultValue = "0") int page, @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(service.list(status, page, size));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<ReportResponse> update(@PathVariable Long id,
            @Valid @RequestBody ReportStatusRequest request) {
        return ApiResponse.success(service.updateStatus(id, request.status()));
    }

    @PostMapping("/{id}/ban-comment")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Void> banComment(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        service.banComment(id, jwt.getSubject());
        return ApiResponse.success("Commenting has been blocked");
    }
}
