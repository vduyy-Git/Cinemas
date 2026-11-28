package com.cinemas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.MovieGenreRequest;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.MovieGenre;
import com.cinemas.repository.GenreRepository;
import com.cinemas.repository.MovieGenreRepository;
import com.cinemas.repository.MovieRepository;
import com.cinemas.model.Genre;

@Service
@Transactional(readOnly = true)
public class MovieGenreService {
    private final MovieGenreRepository links;
    private final MovieRepository movies;
    private final GenreRepository genres;
    public MovieGenreService(MovieGenreRepository links, MovieRepository movies, GenreRepository genres) {
        this.links = links; this.movies = movies; this.genres = genres;
    }
    public List<Genre> byMovie(Long movieId) {
        movies.findById(movieId).filter(movie -> movie.getStatus() == com.cinemas.enums.MovieStatus.published
                || movie.getStatus() == com.cinemas.enums.MovieStatus.upcoming)
                .orElseThrow(() -> new NotFoundException("Movie not found"));
        return links.findByMovie_Id(movieId).stream().map(MovieGenre::getGenre).toList();
    }
    @Transactional
    public void add(Long movieId, MovieGenreRequest request) {
        var movie = movies.findById(movieId).orElseThrow(() -> new NotFoundException("Movie not found"));
        var genre = genres.findById(request.genreId()).orElseThrow(() -> new NotFoundException("Genre not found"));
        var id = new com.cinemas.keys.MovieGenreId(movieId, request.genreId());
        if (links.existsById(id)) return;
        var link = new MovieGenre(); link.setMovie(movie); link.setGenre(genre); links.save(link);
    }
    @Transactional
    public void remove(Long movieId, Integer genreId) {
        var id = new com.cinemas.keys.MovieGenreId(movieId, genreId);
        if (!links.existsById(id)) throw new NotFoundException("Movie genre not found");
        links.deleteById(id);
    }
}
