package com.cinemas.service;

import com.cinemas.dtorequest.MovieRequest;
import com.cinemas.dtoresponse.MovieResponse;
import com.cinemas.exception.ConflictException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Movie;
import com.cinemas.repository.MovieRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

@Service
@Transactional(readOnly = true)
public class MovieService {
    private final MovieRepository movies;

    public MovieService(MovieRepository movies) {
        this.movies = movies;
    }

    public Page<MovieResponse> browse(String query, Boolean featured, int page, int size) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), 100);
        Specification<Movie> specification = (root, criteria, builder) -> {
            var predicates = new ArrayList<Predicate>();
            if (featured != null)
                predicates.add(builder.equal(root.get("featured"), featured));
            if (query != null && !query.isBlank()) {
                String pattern = "%" + query.trim().toLowerCase(Locale.ROOT) + "%";
                predicates.add(builder.or(
                        builder.like(builder.lower(root.get("title")), pattern),
                        builder.like(builder.lower(root.get("originalTitle")), pattern)));
            }
            return builder.and(predicates.toArray(Predicate[]::new));
        };
        var pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.DESC, "createdAt"));
        return movies.findAll(specification, pageable).map(MovieResponse::from);
    }

    public List<MovieResponse> topRated(int size) {
        int safeSize = Math.min(Math.max(size, 1), 50);
        return movies.findByRatingCountGreaterThanOrderByRatingAvgDescRatingCountDesc(
                0,
                PageRequest.of(0, safeSize)).map(MovieResponse::from).getContent();
    }

    public MovieResponse getBySlug(String slug) {
        return movies.findBySlug(slug).map(MovieResponse::from)
                .orElseThrow(() -> new NotFoundException("Movie not found"));
    }

    @Transactional
    public MovieResponse create(MovieRequest request) {
        if (movies.existsBySlug(request.slug().trim())) {
            throw new ConflictException("Movie slug already exists");
        }
        return MovieResponse.from(movies.save(apply(new Movie(), request)));
    }

    @Transactional
    public MovieResponse update(Long id, MovieRequest request) {
        Movie movie = movies.findById(id).orElseThrow(() -> new NotFoundException("Movie not found"));
        movies.findBySlug(request.slug().trim())
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ConflictException("Movie slug already exists");
                });
        return MovieResponse.from(movies.save(apply(movie, request)));
    }

    @Transactional
    public void delete(Long id) {
        if (!movies.existsById(id))
            throw new NotFoundException("Movie not found");
        movies.deleteById(id);
    }

    private Movie apply(Movie movie, MovieRequest request) {
        movie.setSlug(request.slug().trim());
        movie.setTitle(trimToNull(request.title()));
        movie.setOriginalTitle(trimToNull(request.originalTitle()));
        movie.setPosterUrl(trimToNull(request.posterUrl()));
        movie.setBackdropUrl(trimToNull(request.backdropUrl()));
        movie.setTrailerUrl(trimToNull(request.trailerUrl()));
        movie.setCustomM3u8Url(trimToNull(request.customM3u8Url()));
        if (request.featured() != null)
            movie.setFeatured(request.featured());
        return movie;
    }

    private String trimToNull(String value) {
        if (value == null)
            return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
