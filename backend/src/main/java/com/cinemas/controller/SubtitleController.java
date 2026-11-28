package com.cinemas.controller;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.SubtitleResponse;
import com.cinemas.dtorequest.SubtitleRequest;
import com.cinemas.service.SubtitleService;
import jakarta.validation.Valid;
@RestController @RequestMapping("/admin") @PreAuthorize("hasAnyRole('admin','moderator')") @Validated
public class SubtitleController {
    private final SubtitleService service; public SubtitleController(SubtitleService service) { this.service=service; }
    @GetMapping("/episodes/{episodeId}/subtitles") public ApiResponse<List<SubtitleResponse>> list(@PathVariable Long episodeId) { return ApiResponse.success(service.byEpisode(episodeId)); }
    @PostMapping("/episodes/{episodeId}/subtitles") @ResponseStatus(HttpStatus.CREATED) public ApiResponse<SubtitleResponse> create(@PathVariable Long episodeId,@Valid @RequestBody SubtitleRequest request) { return ApiResponse.success("Subtitle created",service.create(episodeId,request)); }
    @PutMapping("/subtitles/{id}") public ApiResponse<SubtitleResponse> update(@PathVariable Long id,@Valid @RequestBody SubtitleRequest request) { return ApiResponse.success("Subtitle updated",service.update(id,request)); }
    @DeleteMapping("/subtitles/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { service.delete(id); }
}
