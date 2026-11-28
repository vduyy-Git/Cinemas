package com.cinemas.dtorequest;

import java.time.OffsetDateTime;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record EpisodeRequest(Long seasonId, @NotNull @Positive Integer episodeNumber,
        @Size(max = 255) String title, String description, @Size(max = 2048) String thumbnailUrl,
        @Positive Integer durationMinutes, OffsetDateTime publishedAt) { }
