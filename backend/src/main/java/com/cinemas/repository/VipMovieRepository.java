package com.cinemas.repository;

import com.cinemas.model.VipMovie;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface VipMovieRepository extends JpaRepository<VipMovie, Long> {
    boolean existsByMovieSlug(String movieSlug);

    Optional<VipMovie> findByMovieSlug(String movieSlug);

    List<VipMovie> findAllByOrderByCreatedAtDesc();

    void deleteByMovieSlug(String movieSlug);
}