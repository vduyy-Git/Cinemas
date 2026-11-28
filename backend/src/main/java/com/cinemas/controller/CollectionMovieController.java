package com.cinemas.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.MovieResponse;
import com.cinemas.dtorequest.CollectionMovieRequest;
import com.cinemas.service.CollectionMovieService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/collections")
@Validated
public class CollectionMovieController {
    private final CollectionMovieService service;
    public CollectionMovieController(CollectionMovieService service) { this.service=service; }
    @GetMapping("/{slug}/movies")
    public ApiResponse<List<MovieResponse>> list(@PathVariable String slug) { return ApiResponse.success(service.list(slug)); }
    @PostMapping("/{id}/movies") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasAnyRole('admin','moderator')")
    public void add(@PathVariable Integer id,@Valid @RequestBody CollectionMovieRequest request) { service.add(id,request); }
    @DeleteMapping("/{id}/movies/{movieId}") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasAnyRole('admin','moderator')")
    public void remove(@PathVariable Integer id,@PathVariable Long movieId) { service.remove(id,movieId); }
}
