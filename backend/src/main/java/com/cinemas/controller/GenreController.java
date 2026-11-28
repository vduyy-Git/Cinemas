package com.cinemas.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtorequest.GenreRequest;
import com.cinemas.model.Genre;
import com.cinemas.service.GenreService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/genres")
@Validated
public class GenreController {
    private final GenreService service;
    public GenreController(GenreService service) { this.service=service; }
    @GetMapping public ApiResponse<List<Genre>> list() { return ApiResponse.success(service.list()); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Genre> create(@Valid @RequestBody GenreRequest request) { return ApiResponse.success("Genre created",service.create(request)); }
    @PutMapping("/{id}") @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<Genre> update(@PathVariable Integer id,@Valid @RequestBody GenreRequest request) { return ApiResponse.success("Genre updated",service.update(id,request)); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasRole('admin')")
    public void delete(@PathVariable Integer id) { service.delete(id); }
}
