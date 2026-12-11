package com.cinemas.controller;

import com.cinemas.dtorequest.MovieRequest;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.MovieResponse;
import com.cinemas.service.MovieService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/movies")
public class MovieController {
    private final MovieService service;

    public MovieController(MovieService service) {
        this.service = service;
    }

    @GetMapping
    public ApiResponse<Page<MovieResponse>> browse(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) Boolean featured,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.success(service.browse(q, featured, page, size));
    }

    @GetMapping("/ranking")
    public ApiResponse<List<MovieResponse>> ranking(@RequestParam(defaultValue = "8") int size) {
        return ApiResponse.success(service.topRated(size));
    }

    @GetMapping("/{slug}")
    public ApiResponse<MovieResponse> get(@PathVariable String slug) {
        return ApiResponse.success(service.getBySlug(slug));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('admin')")
    public ApiResponse<MovieResponse> create(@Valid @RequestBody MovieRequest request) {
        return ApiResponse.success("Movie created", service.create(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('admin')")
    public ApiResponse<MovieResponse> update(@PathVariable Long id, @Valid @RequestBody MovieRequest request) {
        return ApiResponse.success("Movie updated", service.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('admin')")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ApiResponse.success("Movie deleted");
    }
}
