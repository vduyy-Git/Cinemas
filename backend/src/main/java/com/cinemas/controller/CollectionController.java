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
import com.cinemas.dtoresponse.CollectionResponse;
import com.cinemas.dtorequest.CollectionRequest;
import com.cinemas.service.CollectionService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/collections")
@Validated
public class CollectionController {
    private final CollectionService collections;
    public CollectionController(CollectionService collections) { this.collections = collections; }

    @GetMapping
    public ApiResponse<List<CollectionResponse>> active() { return ApiResponse.success(collections.active()); }
    @GetMapping("/{slug}")
    public ApiResponse<CollectionResponse> get(@PathVariable String slug) { return ApiResponse.success(collections.getActive(slug)); }
    @GetMapping("/admin/all")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<List<CollectionResponse>> all() { return ApiResponse.success(collections.all()); }
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<CollectionResponse> create(@Valid @RequestBody CollectionRequest request) {
        return ApiResponse.success("Collection created", collections.create(request));
    }
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<CollectionResponse> update(@PathVariable Integer id, @Valid @RequestBody CollectionRequest request) {
        return ApiResponse.success("Collection updated", collections.update(id, request));
    }
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('admin')")
    public void delete(@PathVariable Integer id) { collections.delete(id); }
}
