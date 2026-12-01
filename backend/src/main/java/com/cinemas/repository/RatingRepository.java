package com.cinemas.repository;

import com.cinemas.model.Rating;
import com.cinemas.keys.RatingId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface RatingRepository extends JpaRepository<Rating, RatingId> {
    boolean existsByUser_IdAndMovieSlug(UUID userId, String movieSlug);

    List<Rating> findByMovieSlug(String movieSlug);

    long countByMovieSlug(String movieSlug);

    @Query("select coalesce(avg(r.score), 0) from Rating r where r.movieSlug = :movieSlug")
    Double averageScoreForMovie(@Param("movieSlug") String movieSlug);
}


