package com.cinemas.dtoresponse;
import com.cinemas.model.Season;
public record SeasonResponse(Long id, Long movieId, Integer seasonNumber, String title) {
    public static SeasonResponse from(Season value) { return new SeasonResponse(value.getId(), value.getMovie().getId(), value.getSeasonNumber(), value.getTitle()); }
}
