package com.cinemas.dtoresponse;

import com.cinemas.model.VipMovie;
import java.time.OffsetDateTime;

public record VipMovieResponse(
        Long id,
        String movieSlug,
        String movieTitle,
        String posterUrl,
        OffsetDateTime createdAt) {
    public static VipMovieResponse from(VipMovie m) {
        return new VipMovieResponse(
                m.getId(),
                m.getMovieSlug(),
                m.getMovieTitle(),
                m.getPosterUrl(),
                m.getCreatedAt());
    }
}