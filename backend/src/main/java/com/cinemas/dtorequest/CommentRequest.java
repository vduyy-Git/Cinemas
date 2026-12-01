package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentRequest(
        @Size(max = 255) String episodeSlug,
        Long parentId,
        @NotBlank @Size(max = 2000) String content) { }
