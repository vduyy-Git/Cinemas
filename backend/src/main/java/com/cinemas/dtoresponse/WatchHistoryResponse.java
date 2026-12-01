package com.cinemas.dtoresponse;

import com.cinemas.model.WatchHistory;
import java.time.OffsetDateTime;

public record WatchHistoryResponse(Long id, String movieSlug, String movieTitle, String posterUrl,
        String episodeSlug, String episodeName, Integer progressSeconds, Integer durationSeconds,
        boolean completed, OffsetDateTime lastWatchedAt) {
    public static WatchHistoryResponse from(WatchHistory item) {
        return new WatchHistoryResponse(item.getId(), item.getMovieSlug(), item.getMovieTitle(),
                item.getPosterUrl(), item.getEpisodeSlug(), item.getEpisodeName(),
                item.getProgressSeconds(), item.getDurationSeconds(), item.isCompleted(),
                item.getLastWatchedAt());
    }
}
