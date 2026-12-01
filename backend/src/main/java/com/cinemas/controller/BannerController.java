package com.cinemas.controller;

import com.cinemas.dtorequest.BannerRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.BannerResponse;
import com.cinemas.service.BannerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/banners")
public class BannerController {
    private final BannerService service;

    public BannerController(BannerService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<List<BannerResponse>> active() {
        return ApiResponse.success(service.active());
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('admin')")
    public ApiResponse<List<BannerResponse>> all() {
        return ApiResponse.success(service.all());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('admin')")
    public ApiResponse<BannerResponse> create(@Valid @RequestBody BannerRequest request) {
        return ApiResponse.success("Banner created", service.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('admin')")
    public ApiResponse<BannerResponse> update(@PathVariable Integer id, @Valid @RequestBody BannerRequest request) {
        return ApiResponse.success("Banner updated", service.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('admin')")
    public ApiResponse<Void> delete(@PathVariable Integer id) {
        service.delete(id);
        return ApiResponse.success("Banner deleted");
    }
}
