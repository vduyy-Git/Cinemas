package com.cinemas.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cinemas.dtoresponse.EpisodeResponse;
import com.cinemas.dtoresponse.PlaybackResponse;
import com.cinemas.enums.MovieStatus;
import com.cinemas.exception.NotFoundException;
import com.cinemas.repository.EpisodeRepository;
import com.cinemas.repository.MovieRepository;
import com.cinemas.repository.SubtitleRepository;
import com.cinemas.repository.VideoSourceRepository;

@Service
@Transactional(readOnly = true)
public class PlaybackService {
    private final MovieRepository movies;
    private final EpisodeRepository episodes;
    private final VideoSourceRepository sources;
    private final SubtitleRepository subtitles;

    public PlaybackService(MovieRepository movies, EpisodeRepository episodes,
            VideoSourceRepository sources, SubtitleRepository subtitles) {
        this.movies = movies;
        this.episodes = episodes;
        this.sources = sources;
        this.subtitles = subtitles;
    }

    public List<EpisodeResponse> episodes(Long movieId) {
        var movie = movies.findById(movieId)
                .filter(value -> value.getStatus() == MovieStatus.published)
                .orElseThrow(() -> new NotFoundException("Movie not found"));
        return episodes.findByMovie_IdOrderByEpisodeNumberAsc(movie.getId()).stream()
                .map(EpisodeResponse::from).toList();
    }

    public PlaybackResponse playback(Long episodeId) {
        var episode = episodes.findById(episodeId)
                .filter(value -> value.getMovie().getStatus() == MovieStatus.published)
                .orElseThrow(() -> new NotFoundException("Episode not found"));
        var videoItems = sources.findByEpisode_IdAndActiveTrue(episodeId).stream()
                .map(value -> new PlaybackResponse.VideoSourceResponse(value.getQuality().getDatabaseValue(),
                        value.getUrl(), value.getServerName())).toList();
        var subtitleItems = subtitles.findByEpisode_Id(episodeId).stream()
                .map(value -> new PlaybackResponse.SubtitleResponse(value.getLanguageCode(), value.getLabel(),
                        value.getUrl(), value.isDefaultSubtitle())).toList();
        return new PlaybackResponse(episode.getId(), videoItems, subtitleItems);
    }
}
