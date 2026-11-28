package com.cinemas.dtorequest;

import com.cinemas.enums.VideoQuality;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record VideoSourceRequest(@NotNull VideoQuality quality, @NotBlank @Size(max = 2048) String url,
        @Size(max = 255) String serverName, Boolean active) { }
