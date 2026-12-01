package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ReportRequest(
        @Size(max = 255) String movieSlug,
        @Size(max = 255) String episodeSlug,
        Long commentId,
        @NotBlank @Size(max = 1000) String reason) { }
