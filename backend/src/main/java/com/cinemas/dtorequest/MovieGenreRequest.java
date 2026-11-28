package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotNull;

public record MovieGenreRequest(@NotNull Integer genreId) { }
