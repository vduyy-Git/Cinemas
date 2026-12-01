package com.cinemas.repository;

import com.cinemas.model.WatchHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface WatchHistoryRepository extends JpaRepository<WatchHistory, Long> {
    List<WatchHistory> findByUser_IdOrderByLastWatchedAtDesc(UUID userId);

    List<WatchHistory> findByUser_IdAndCompletedTrueOrderByLastWatchedAtDesc(UUID userId);

    Optional<WatchHistory> findByUser_IdAndMovieSlug(UUID userId, String movieSlug);

    void deleteByUser_IdAndMovieSlug(UUID userId, String movieSlug);

    long countByUser_Id(UUID userId);
}


