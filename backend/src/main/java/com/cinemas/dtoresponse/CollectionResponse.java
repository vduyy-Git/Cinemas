package com.cinemas.dtoresponse;

import com.cinemas.model.Collection;

public record CollectionResponse(Integer id, String name, String slug, String description,
        Integer sortOrder, boolean active) {
    public static CollectionResponse from(Collection value) {
        return new CollectionResponse(value.getId(), value.getName(), value.getSlug(),
                value.getDescription(), value.getSortOrder(), value.isActive());
    }
}
