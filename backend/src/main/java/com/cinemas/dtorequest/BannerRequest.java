package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BannerRequest(
        @NotBlank @Size(max = 255) String movieSlug,
        @NotBlank @Size(max = 255) String title,
        @Size(max = 255) String subtitle,
        @Size(max = 255) String genreText,
        @Size(max = 255) String rankText,
        @Size(max = 32) String ageRating,
        String description,
        @NotBlank @Size(max = 2048) String backdropUrl,
        @Size(max = 2048) String trailerUrl,
        Integer sortOrder,
        Boolean active) { }
