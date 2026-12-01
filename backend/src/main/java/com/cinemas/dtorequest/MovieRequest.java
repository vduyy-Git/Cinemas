package com.cinemas.dtorequest;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record MovieRequest(
        @jakarta.validation.constraints.NotBlank
        @Size(max = 255)
        @Pattern(regexp = "[a-z0-9]+(?:-[a-z0-9]+)*")
        String slug,
        @Size(max = 500) String title,
        @Size(max = 500) String originalTitle,
        @Size(max = 2048) String posterUrl,
        @Size(max = 2048) String backdropUrl,
        @Size(max = 2048) String trailerUrl,
        @Size(max = 2048) String customM3u8Url,
        Boolean featured) { }
