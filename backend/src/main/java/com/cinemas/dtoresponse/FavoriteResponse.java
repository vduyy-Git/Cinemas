package com.cinemas.dtoresponse;

import com.cinemas.model.Favorite;
import java.time.OffsetDateTime;

public record FavoriteResponse(String movieSlug, String movieTitle, String posterUrl,
        Integer releaseYear, OffsetDateTime createdAt) {
    public static FavoriteResponse from(Favorite value) {
        return new FavoriteResponse(value.getMovieSlug(), value.getMovieTitle(), value.getPosterUrl(),
                value.getReleaseYear(), value.getCreatedAt());
    }
}
