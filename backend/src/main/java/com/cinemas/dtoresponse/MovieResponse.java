package com.cinemas.dtoresponse;

import com.cinemas.model.Movie;
import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record MovieResponse(
        Long id, String slug, String title, String originalTitle,
        String posterUrl, String backdropUrl, String trailerUrl, String customM3u8Url,
        boolean featured, Long viewCount, BigDecimal ratingAvg, Integer ratingCount,
        OffsetDateTime createdAt, OffsetDateTime updatedAt) {
    public static MovieResponse from(Movie movie) {
        return new MovieResponse(movie.getId(), movie.getSlug(), movie.getTitle(), movie.getOriginalTitle(),
                movie.getPosterUrl(), movie.getBackdropUrl(), movie.getTrailerUrl(), movie.getCustomM3u8Url(),
                movie.isFeatured(), movie.getViewCount(), movie.getRatingAvg(), movie.getRatingCount(),
                movie.getCreatedAt(), movie.getUpdatedAt());
    }
}
