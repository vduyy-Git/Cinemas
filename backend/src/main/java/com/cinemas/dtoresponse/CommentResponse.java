package com.cinemas.dtoresponse;

import com.cinemas.model.Comment;
import java.time.OffsetDateTime;
import java.util.UUID;

public record CommentResponse(Long id, UUID userId, String username, String displayName, String avatarUrl,
        String movieSlug, String episodeSlug, Long parentId, String content, boolean hidden,
        OffsetDateTime createdAt) {
    public static CommentResponse from(Comment value) {
        var user = value.getUser();
        return new CommentResponse(value.getId(), user.getId(), user.getUsername(), user.getDisplayName(),
                user.getAvatarUrl(), value.getMovieSlug(), value.getEpisodeSlug(),
                value.getParent() == null ? null : value.getParent().getId(), value.getContent(),
                value.isHidden(), value.getCreatedAt());
    }
}
