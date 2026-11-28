package com.cinemas.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cinemas.dtoresponse.MovieResponse;
import com.cinemas.dtorequest.CollectionMovieRequest;
import com.cinemas.enums.MovieStatus;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.CollectionMovie;
import com.cinemas.repository.CollectionMovieRepository;
import com.cinemas.repository.CollectionRepository;
import com.cinemas.repository.MovieRepository;

@Service
@Transactional(readOnly = true)
public class CollectionMovieService {
    private final CollectionMovieRepository items;
    private final CollectionRepository collections;
    private final MovieRepository movies;
    public CollectionMovieService(CollectionMovieRepository items, CollectionRepository collections, MovieRepository movies) {
        this.items = items; this.collections = collections; this.movies = movies;
    }

    public List<MovieResponse> list(String slug) {
        var collection = collections.findBySlug(slug).filter(com.cinemas.model.Collection::isActive)
                .orElseThrow(() -> new NotFoundException("Collection not found"));
        return items.findByCollection_IdOrderBySortOrderAsc(collection.getId()).stream()
                .map(CollectionMovie::getMovie)
                .filter(movie -> movie.getStatus() == MovieStatus.published || movie.getStatus() == MovieStatus.upcoming)
                .map(MovieResponse::from).toList();
    }

    @Transactional
    public void add(Integer collectionId, CollectionMovieRequest request) {
        var collection = collections.findById(collectionId).orElseThrow(() -> new NotFoundException("Collection not found"));
        var movie = movies.findById(request.movieId()).filter(value -> value.getStatus() == MovieStatus.published
                || value.getStatus() == MovieStatus.upcoming).orElseThrow(() -> new NotFoundException("Movie not found"));
        var id = new com.cinemas.keys.CollectionMovieId(collectionId, request.movieId());
        if (items.existsById(id)) return;
        var item = new CollectionMovie();
        item.setCollection(collection);
        item.setMovie(movie);
        item.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        items.save(item);
    }

    @Transactional
    public void remove(Integer collectionId, Long movieId) {
        if (!collections.existsById(collectionId)) throw new NotFoundException("Collection not found");
        if (!movies.existsById(movieId)) throw new NotFoundException("Movie not found");
        items.deleteById(new com.cinemas.keys.CollectionMovieId(collectionId, movieId));
    }
}
