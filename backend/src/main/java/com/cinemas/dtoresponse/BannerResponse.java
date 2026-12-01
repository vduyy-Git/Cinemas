package com.cinemas.dtoresponse;

import com.cinemas.model.Banner;

public record BannerResponse(Integer id, String movieSlug, String title, String subtitle,
        String genreText, String rankText, String ageRating, String description,
        String backdropUrl, String trailerUrl, Integer sortOrder, boolean active) {
    public static BannerResponse from(Banner value) {
        return new BannerResponse(value.getId(), value.getMovieSlug(), value.getTitle(), value.getSubtitle(),
                value.getGenreText(), value.getRankText(), value.getAgeRating(), value.getDescription(),
                value.getBackdropUrl(), value.getTrailerUrl(), value.getSortOrder(), value.isActive());
    }
}
