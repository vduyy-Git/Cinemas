package com.cinemas.controller;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.SeasonResponse;
import com.cinemas.dtorequest.SeasonRequest;
import com.cinemas.service.SeasonService;
import jakarta.validation.Valid;
@RestController @RequestMapping("/admin") @PreAuthorize("hasAnyRole('admin','moderator')") @Validated
public class SeasonController {
    private final SeasonService service; public SeasonController(SeasonService service) { this.service=service; }
    @GetMapping("/movies/{movieId}/seasons") public ApiResponse<List<SeasonResponse>> list(@PathVariable Long movieId) { return ApiResponse.success(service.byMovie(movieId)); }
    @PostMapping("/movies/{movieId}/seasons") @ResponseStatus(HttpStatus.CREATED) public ApiResponse<SeasonResponse> create(@PathVariable Long movieId,@Valid @RequestBody SeasonRequest request) { return ApiResponse.success("Season created",service.create(movieId,request)); }
    @PutMapping("/seasons/{id}") public ApiResponse<SeasonResponse> update(@PathVariable Long id,@Valid @RequestBody SeasonRequest request) { return ApiResponse.success("Season updated",service.update(id,request)); }
    @DeleteMapping("/seasons/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { service.delete(id); }
}
