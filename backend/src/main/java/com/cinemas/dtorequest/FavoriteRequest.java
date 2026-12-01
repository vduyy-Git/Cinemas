package com.cinemas.dtorequest;

import jakarta.validation.constraints.Size;

public record FavoriteRequest(
        @Size(max = 500) String movieTitle,
        @Size(max = 2048) String posterUrl,
        Integer releaseYear) { }
