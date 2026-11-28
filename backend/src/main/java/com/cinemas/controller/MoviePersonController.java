package com.cinemas.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.MoviePersonResponse;
import com.cinemas.dtorequest.MoviePersonRequest;
import com.cinemas.service.MoviePersonService;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/movies/{movieId}/people")
@Validated
public class MoviePersonController {
    private final MoviePersonService service;
    public MoviePersonController(MoviePersonService service) { this.service=service; }
    @GetMapping public ApiResponse<List<MoviePersonResponse>> list(@PathVariable Long movieId) { return ApiResponse.success(service.byMovie(movieId)); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) @PreAuthorize("hasAnyRole('admin','moderator')")
    public ApiResponse<MoviePersonResponse> add(@PathVariable Long movieId,@Valid @RequestBody MoviePersonRequest request) { return ApiResponse.success("Movie credit saved",service.add(movieId,request)); }
    @DeleteMapping("/{personId}/{role}") @ResponseStatus(HttpStatus.NO_CONTENT) @PreAuthorize("hasAnyRole('admin','moderator')")
    public void remove(@PathVariable Long movieId,@PathVariable Long personId,@PathVariable com.cinemas.enums.PersonRole role) { service.remove(movieId,personId,role); }
}
