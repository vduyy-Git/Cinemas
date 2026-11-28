package com.cinemas.service;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.WatchProgressRequest;
import com.cinemas.dtoresponse.WatchHistoryResponse;
import com.cinemas.exception.BadRequestException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.WatchHistory;
import com.cinemas.repository.EpisodeRepository;
import com.cinemas.repository.ProfileRepository;
import com.cinemas.repository.WatchHistoryRepository;

@Service
@Transactional(readOnly = true)
public class WatchHistoryService {
    private final ProfileRepository profiles; private final EpisodeRepository episodes; private final WatchHistoryRepository history;
    public WatchHistoryService(ProfileRepository profiles, EpisodeRepository episodes, WatchHistoryRepository history) { this.profiles=profiles; this.episodes=episodes; this.history=history; }
    public List<WatchHistoryResponse> list(UUID userId) { return history.findByUser_IdOrderByLastWatchedAtDesc(userId).stream().map(WatchHistoryResponse::from).toList(); }
    @Transactional public WatchHistoryResponse save(UUID userId, Long episodeId, WatchProgressRequest request) {
        var user=profiles.findById(userId).orElseThrow(() -> new NotFoundException("User profile not found"));
        var episode=episodes.findById(episodeId).filter(e -> e.getMovie().getStatus()==com.cinemas.enums.MovieStatus.published).orElseThrow(() -> new NotFoundException("Episode not found"));
        if (request.durationSeconds()!=null&&request.progressSeconds()>request.durationSeconds()) throw new BadRequestException("Progress cannot exceed duration");
        var item=history.findByUser_IdAndEpisode_Id(userId,episodeId).orElseGet(WatchHistory::new);
        item.setUser(user); item.setMovie(episode.getMovie()); item.setEpisode(episode); item.setProgressSeconds(request.progressSeconds()); item.setDurationSeconds(request.durationSeconds());
        item.setCompleted(request.durationSeconds()!=null&&request.progressSeconds()>=request.durationSeconds()); item.setLastWatchedAt(OffsetDateTime.now(ZoneOffset.UTC));
        return WatchHistoryResponse.from(history.save(item));
    }
}
