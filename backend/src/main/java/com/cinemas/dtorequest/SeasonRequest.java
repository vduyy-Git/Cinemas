package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record SeasonRequest(@NotNull @Positive Integer seasonNumber, @Size(max = 255) String title) { }
