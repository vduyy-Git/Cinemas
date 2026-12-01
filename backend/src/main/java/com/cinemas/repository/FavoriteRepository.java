package com.cinemas.repository;

import com.cinemas.model.Favorite;
import com.cinemas.keys.FavoriteId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface FavoriteRepository extends JpaRepository<Favorite, FavoriteId> {
    List<Favorite> findByUser_IdOrderByCreatedAtDesc(UUID userId);

    boolean existsByUser_IdAndMovieSlug(UUID userId, String movieSlug);

    void deleteByUser_IdAndMovieSlug(UUID userId, String movieSlug);

    List<Favorite> findByMovieSlugOrderByCreatedAtDesc(String movieSlug);
}


