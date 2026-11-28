package com.cinemas.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtorequest.MovieGenreRequest;
import com.cinemas.model.Genre;
import com.cinemas.service.MovieGenreService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/movies/{movieId}/genres")
public class MovieGenreController {
    private final MovieGenreService service;
    public MovieGenreController(MovieGenreService service) { this.service=service; }
    @GetMapping public ApiResponse<List<Genre>> list(@PathVariable Long movieId) { return ApiResponse.success(service.byMovie(movieId)); }
    @PostMapping @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasAnyRole('admin','moderator')")
    public void add(@PathVariable Long movieId,@Valid @RequestBody MovieGenreRequest request) { service.add(movieId,request); }
    @DeleteMapping("/{genreId}") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasAnyRole('admin','moderator')")
    public void remove(@PathVariable Long movieId,@PathVariable Integer genreId) { service.remove(movieId,genreId); }
}
