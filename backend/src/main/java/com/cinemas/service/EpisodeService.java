package com.cinemas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.EpisodeRequest;
import com.cinemas.dtoresponse.EpisodeResponse;
import com.cinemas.exception.BadRequestException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Episode;
import com.cinemas.repository.EpisodeRepository;
import com.cinemas.repository.MovieRepository;
import com.cinemas.repository.SeasonRepository;

@Service
@Transactional(readOnly = true)
public class EpisodeService {
    private final EpisodeRepository episodes; private final MovieRepository movies; private final SeasonRepository seasons;
    public EpisodeService(EpisodeRepository episodes, MovieRepository movies, SeasonRepository seasons) { this.episodes=episodes; this.movies=movies; this.seasons=seasons; }
    public List<EpisodeResponse> bySeason(Long seasonId) {
        if (!seasons.existsById(seasonId)) throw new NotFoundException("Season not found");
        return episodes.findBySeason_IdOrderByEpisodeNumberAsc(seasonId).stream().map(EpisodeResponse::from).toList();
    }
    @Transactional public EpisodeResponse create(Long movieId, EpisodeRequest request) {
        var movie=movies.findById(movieId).orElseThrow(() -> new NotFoundException("Movie not found"));
        var episode=new Episode(); episode.setMovie(movie); return EpisodeResponse.from(episodes.save(apply(episode,request,movieId)));
    }
    @Transactional public EpisodeResponse update(Long id, EpisodeRequest request) {
        var episode=episodes.findById(id).orElseThrow(() -> new NotFoundException("Episode not found"));
        return EpisodeResponse.from(episodes.save(apply(episode,request,episode.getMovie().getId())));
    }
    @Transactional public void delete(Long id) { if (!episodes.existsById(id)) throw new NotFoundException("Episode not found"); episodes.deleteById(id); }
    private Episode apply(Episode episode, EpisodeRequest request, Long movieId) {
        episode.setEpisodeNumber(request.episodeNumber()); episode.setTitle(request.title()); episode.setDescription(request.description());
        episode.setThumbnailUrl(request.thumbnailUrl()); episode.setDurationMinutes(request.durationMinutes()); episode.setPublishedAt(request.publishedAt());
        if (request.seasonId()==null) episode.setSeason(null);
        else { var season=seasons.findById(request.seasonId()).orElseThrow(() -> new NotFoundException("Season not found")); if (!season.getMovie().getId().equals(movieId)) throw new BadRequestException("Season belongs to another movie"); episode.setSeason(season); }
        return episode;
    }
}
