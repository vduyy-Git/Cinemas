package com.cinemas.controller;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.VideoSourceAdminResponse;
import com.cinemas.dtorequest.VideoSourceRequest;
import com.cinemas.service.VideoSourceService;
import jakarta.validation.Valid;
@RestController @RequestMapping("/admin") @PreAuthorize("hasAnyRole('admin','moderator')") @Validated
public class VideoSourceController {
    private final VideoSourceService service; public VideoSourceController(VideoSourceService service) { this.service=service; }
    @GetMapping("/episodes/{episodeId}/sources") public ApiResponse<List<VideoSourceAdminResponse>> list(@PathVariable Long episodeId) { return ApiResponse.success(service.byEpisode(episodeId)); }
    @PostMapping("/episodes/{episodeId}/sources") @ResponseStatus(HttpStatus.CREATED) public ApiResponse<VideoSourceAdminResponse> create(@PathVariable Long episodeId,@Valid @RequestBody VideoSourceRequest request) { return ApiResponse.success("Video source created",service.create(episodeId,request)); }
    @PutMapping("/video-sources/{id}") public ApiResponse<VideoSourceAdminResponse> update(@PathVariable Long id,@Valid @RequestBody VideoSourceRequest request) { return ApiResponse.success("Video source updated",service.update(id,request)); }
    @DeleteMapping("/video-sources/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void delete(@PathVariable Long id) { service.delete(id); }
}
