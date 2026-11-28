package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubtitleRequest(@NotBlank @Size(max = 12) String languageCode,
        @NotBlank @Size(max = 100) String label, @NotBlank @Size(max = 2048) String url,
        Boolean defaultSubtitle) { }
