package com.cinemas.service;

import com.cinemas.dtorequest.WatchProgressRequest;
import com.cinemas.dtoresponse.WatchHistoryResponse;
import com.cinemas.exception.BadRequestException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.WatchHistory;
import com.cinemas.repository.ProfileRepository;
import com.cinemas.repository.WatchHistoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class WatchHistoryService {
    private final ProfileRepository profiles;
    private final WatchHistoryRepository history;

    public WatchHistoryService(ProfileRepository profiles, WatchHistoryRepository history) {
        this.profiles = profiles;
        this.history = history;
    }

    public List<WatchHistoryResponse> list(String userId) {
        return history.findByUser_IdOrderByLastWatchedAtDesc(UUID.fromString(userId)).stream()
                .map(WatchHistoryResponse::from).toList();
    }

    @Transactional
    public WatchHistoryResponse save(String userId, WatchProgressRequest request) {
        UUID id = UUID.fromString(userId);
        var user = profiles.findById(id).orElseThrow(() -> new NotFoundException("Profile not found"));
        if (request.durationSeconds() != null && request.progressSeconds() > request.durationSeconds()) {
            throw new BadRequestException("Progress cannot exceed duration");
        }

        var item = history.findByUser_IdAndMovieSlug(id, request.movieSlug().trim())
                .orElseGet(WatchHistory::new);
        item.setUser(user);
        item.setMovieSlug(request.movieSlug().trim());
        item.setMovieTitle(request.movieTitle().trim());
        item.setPosterUrl(trimToNull(request.posterUrl()));
        item.setEpisodeSlug(request.episodeSlug() == null || request.episodeSlug().isBlank()
                ? "full" : request.episodeSlug().trim());
        item.setEpisodeName(trimToNull(request.episodeName()));
        item.setProgressSeconds(request.progressSeconds());
        item.setDurationSeconds(request.durationSeconds() == null ? 0 : request.durationSeconds());
        item.setCompleted(request.durationSeconds() != null && request.progressSeconds() >= request.durationSeconds());
        item.setLastWatchedAt(OffsetDateTime.now(ZoneOffset.UTC));
        return WatchHistoryResponse.from(history.save(item));
    }

    @Transactional
    public void delete(String userId, String movieSlug) {
        history.deleteByUser_IdAndMovieSlug(UUID.fromString(userId), movieSlug);
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
