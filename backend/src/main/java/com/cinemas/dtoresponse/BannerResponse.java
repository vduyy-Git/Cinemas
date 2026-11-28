package com.cinemas.dtoresponse;

import com.cinemas.model.Banner;

public record BannerResponse(Integer id, Long movieId, String imageUrl, String title,
        String link, Integer sortOrder, boolean active) {
    public static BannerResponse from(Banner value) {
        return new BannerResponse(value.getId(), value.getMovie() == null ? null : value.getMovie().getId(),
                value.getImageUrl(), value.getTitle(), value.getLink(), value.getSortOrder(), value.isActive());
    }
}
