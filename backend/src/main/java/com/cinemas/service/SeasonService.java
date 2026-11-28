package com.cinemas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.SeasonRequest;
import com.cinemas.dtoresponse.SeasonResponse;
import com.cinemas.exception.ConflictException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Season;
import com.cinemas.repository.MovieRepository;
import com.cinemas.repository.SeasonRepository;

@Service
@Transactional(readOnly = true)
public class SeasonService {
    private final SeasonRepository seasons; private final MovieRepository movies;
    public SeasonService(SeasonRepository seasons, MovieRepository movies) { this.seasons=seasons; this.movies=movies; }
    public List<SeasonResponse> byMovie(Long movieId) {
        if (!movies.existsById(movieId)) throw new NotFoundException("Movie not found");
        return seasons.findByMovie_IdOrderBySeasonNumberAsc(movieId).stream().map(SeasonResponse::from).toList();
    }
    @Transactional public SeasonResponse create(Long movieId, SeasonRequest request) {
        var movie=movies.findById(movieId).orElseThrow(() -> new NotFoundException("Movie not found"));
        if (seasons.findByMovie_IdAndSeasonNumber(movieId, request.seasonNumber()).isPresent()) throw new ConflictException("Season number already exists for this movie");
        var value=new Season(); value.setMovie(movie); return SeasonResponse.from(seasons.save(apply(value,request)));
    }
    @Transactional public SeasonResponse update(Long id, SeasonRequest request) {
        var value=seasons.findById(id).orElseThrow(() -> new NotFoundException("Season not found"));
        seasons.findByMovie_IdAndSeasonNumber(value.getMovie().getId(), request.seasonNumber()).filter(other -> !other.getId().equals(id)).ifPresent(other -> { throw new ConflictException("Season number already exists for this movie"); });
        return SeasonResponse.from(seasons.save(apply(value,request)));
    }
    @Transactional public void delete(Long id) { if (!seasons.existsById(id)) throw new NotFoundException("Season not found"); seasons.deleteById(id); }
    private Season apply(Season value, SeasonRequest request) { value.setSeasonNumber(request.seasonNumber()); value.setTitle(request.title()); return value; }
}
