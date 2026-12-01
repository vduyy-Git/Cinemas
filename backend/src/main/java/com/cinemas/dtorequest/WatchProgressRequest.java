package com.cinemas.dtorequest;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record WatchProgressRequest(
        @NotBlank @Size(max = 255) String movieSlug,
        @NotBlank @Size(max = 500) String movieTitle,
        @Size(max = 2048) String posterUrl,
        @Size(max = 255) String episodeSlug,
        @Size(max = 255) String episodeName,
        @NotNull @Min(0) Integer progressSeconds,
        @Min(0) Integer durationSeconds) { }
