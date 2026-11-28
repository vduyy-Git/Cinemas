package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record CollectionMovieRequest(@NotNull Long movieId, @PositiveOrZero Integer sortOrder) { }
