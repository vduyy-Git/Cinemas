package com.cinemas.controller;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.EpisodeResponse;
import com.cinemas.dtorequest.EpisodeRequest;
import com.cinemas.service.EpisodeService;
import jakarta.validation.Valid;
@RestController @RequestMapping("/admin") @PreAuthorize("hasAnyRole('admin','moderator')") @Validated
public class EpisodeController {
    private final EpisodeService service; public EpisodeController(EpisodeService service) { this.service=service; }
    @GetMapping("/seasons/{seasonId}/episodes") public ApiResponse<List<EpisodeResponse>> list(@PathVariable Long seasonId) { return ApiResponse.success(service.bySeason(seasonId)); }
    @PostMapping("/movies/{movieId}/episodes") @ResponseStatus(HttpStatus.CREATED) public ApiResponse<EpisodeResponse> create(@PathVariable Long movieId,@Valid @RequestBody EpisodeRequest request) { return ApiResponse.success("Episode created",service.create(movieId,request)); }
    @PutMapping("/episodes/{id}") public ApiResponse<EpisodeResponse> update(@PathVariable Long id,@Valid @RequestBody EpisodeRequest request) { return ApiResponse.success("Episode updated",service.update(id,request)); }
    @DeleteMapping("/episodes/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { service.delete(id); }
}
