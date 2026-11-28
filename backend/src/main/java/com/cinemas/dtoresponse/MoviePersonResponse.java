package com.cinemas.dtoresponse;

import com.cinemas.model.MoviePerson;

public record MoviePersonResponse(Long movieId, Long personId, String personName, String personSlug,
        String role, String characterName, Integer sortOrder) {
    public static MoviePersonResponse from(MoviePerson item) {
        return new MoviePersonResponse(item.getMovie().getId(), item.getPerson().getId(), item.getPerson().getName(),
                item.getPerson().getSlug(), item.getRole().name(), item.getCharacterName(), item.getSortOrder());
    }
}
