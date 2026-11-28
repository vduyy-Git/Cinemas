package com.cinemas.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.cinemas.dtoresponse.ApiResponse;
import com.cinemas.dtoresponse.EpisodeResponse;
import com.cinemas.dtoresponse.PlaybackResponse;
import com.cinemas.service.PlaybackService;

@RestController
@RequestMapping("/")
public class PlaybackController {
    private final PlaybackService service;

    public PlaybackController(PlaybackService service) {
        this.service = service;
    }

    @GetMapping("/movies/{movieId}/episodes")
    public ApiResponse<List<EpisodeResponse>> episodes(@PathVariable Long movieId) {
        return ApiResponse.success(service.episodes(movieId));
    }

    @GetMapping("/episodes/{episodeId}/playback")
    public ApiResponse<PlaybackResponse> playback(@PathVariable Long episodeId) {
        return ApiResponse.success(service.playback(episodeId));
    }
}
