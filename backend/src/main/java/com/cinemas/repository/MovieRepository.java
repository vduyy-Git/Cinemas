package com.cinemas.repository;

import com.cinemas.model.Movie;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.Optional;

public interface MovieRepository extends JpaRepository<Movie, Long>, JpaSpecificationExecutor<Movie> {
        Optional<Movie> findBySlug(String slug);

        Page<Movie> findByFeaturedTrueOrderByCreatedAtDesc(Pageable pageable);

        Page<Movie> findByTitleContainingIgnoreCase(String title, Pageable pageable);

        Page<Movie> findByOriginalTitleContainingIgnoreCase(String originalTitle, Pageable pageable);

        Page<Movie> findByTitleContainingIgnoreCaseOrOriginalTitleContainingIgnoreCase(
                        String title,
                        String originalTitle,
                        Pageable pageable);

        Page<Movie> findAllByOrderByViewCountDesc(Pageable pageable);

        Page<Movie> findAllByOrderByRatingAvgDesc(Pageable pageable);

        Page<Movie> findByRatingCountGreaterThanOrderByRatingAvgDescRatingCountDesc(
                        Integer ratingCount,
                        Pageable pageable);

        boolean existsBySlug(String slug);
}
