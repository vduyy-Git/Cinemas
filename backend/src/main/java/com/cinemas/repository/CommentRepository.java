package com.cinemas.repository;

import com.cinemas.model.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    Page<Comment> findByMovieSlugAndHiddenFalseAndParentIsNullOrderByCreatedAtDesc(
            String movieSlug,
            Pageable pageable
    );

    Page<Comment> findByParent_IdAndHiddenFalseOrderByCreatedAtAsc(
            Long parentId,
            Pageable pageable
    );

    Page<Comment> findByMovieSlugAndEpisodeSlugAndHiddenFalseAndParentIsNullOrderByCreatedAtDesc(
            String movieSlug,
            String episodeSlug,
            Pageable pageable
    );

    Page<Comment> findByUser_IdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    long countByMovieSlugAndHiddenFalse(String movieSlug);
}


