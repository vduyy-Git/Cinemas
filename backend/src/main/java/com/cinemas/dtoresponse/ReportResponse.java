package com.cinemas.dtoresponse;

import com.cinemas.enums.ReportStatus;
import com.cinemas.model.Report;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ReportResponse(Long id, UUID userId, String movieSlug, String episodeSlug,
        Long commentId, UUID commentUserId, String commentAuthorName, String commentContent,
        String reason, ReportStatus status, OffsetDateTime createdAt) {
    public static ReportResponse from(Report value) {
        return new ReportResponse(value.getId(), value.getUser() == null ? null : value.getUser().getId(),
                value.getMovieSlug(), value.getEpisodeSlug(),
                value.getComment() == null ? null : value.getComment().getId(),
                value.getComment() == null ? null : value.getComment().getUser().getId(),
                value.getComment() == null ? null : commentAuthorName(value),
                value.getComment() == null ? null : value.getComment().getContent(),
                value.getReason(), value.getStatus(), value.getCreatedAt());
    }

    private static String commentAuthorName(Report value) {
        var user = value.getComment().getUser();
        if (user.getDisplayName() != null && !user.getDisplayName().isBlank()) {
            return user.getDisplayName();
        }
        return user.getUsername() == null || user.getUsername().isBlank()
                ? "Thành viên"
                : user.getUsername();
    }
}
