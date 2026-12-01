package com.cinemas.dtoresponse;

import com.cinemas.enums.ReportStatus;
import com.cinemas.model.Report;
import java.time.OffsetDateTime;
import java.util.UUID;

public record ReportResponse(Long id, UUID userId, String movieSlug, String episodeSlug,
        Long commentId, String reason, ReportStatus status, OffsetDateTime createdAt) {
    public static ReportResponse from(Report value) {
        return new ReportResponse(value.getId(), value.getUser() == null ? null : value.getUser().getId(),
                value.getMovieSlug(), value.getEpisodeSlug(),
                value.getComment() == null ? null : value.getComment().getId(),
                value.getReason(), value.getStatus(), value.getCreatedAt());
    }
}
