package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.UUID;

public record NotificationRequest(
        @NotNull UUID userId,
        @NotBlank @Size(max = 255) String title,
        String body,
        @Size(max = 2048) String link) { }
