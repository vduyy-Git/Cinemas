package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BannerRequest(Long movieId, @NotBlank @Size(max = 2048) String imageUrl,
        @Size(max = 255) String title, @Size(max = 2048) String link,
        Integer sortOrder, Boolean active) { }
