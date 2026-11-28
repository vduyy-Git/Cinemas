package com.cinemas.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.BannerResponse;
import com.cinemas.dtorequest.BannerRequest;
import com.cinemas.service.BannerService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/banners")
@Validated
public class BannerController {
    private final BannerService service;
    public BannerController(BannerService service) { this.service = service; }

    @GetMapping
    public ApiResponse<List<BannerResponse>> active() { return ApiResponse.success(service.active()); }

    @GetMapping("/admin")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<List<BannerResponse>> all() { return ApiResponse.success(service.all()); }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<BannerResponse> create(@Valid @RequestBody BannerRequest request) {
        return ApiResponse.success("Banner created", service.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<BannerResponse> update(@PathVariable Integer id, @Valid @RequestBody BannerRequest request) {
        return ApiResponse.success("Banner updated", service.update(id, request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('admin')")
    public void delete(@PathVariable Integer id) { service.delete(id); }
}
