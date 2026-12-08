package com.cinemas.repository;

import com.cinemas.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    // Lấy thông báo đang bật cho toàn bộ phim (movieSlug IS NULL) hoặc riêng phim
    // hiện tại
    @Query("""
                SELECT n FROM Notification n
                WHERE n.active = true
                  AND (n.movieSlug IS NULL OR n.movieSlug = '' OR n.movieSlug = :movieSlug)
                ORDER BY n.createdAt DESC
            """)
    List<Notification> findActiveForMovie(@Param("movieSlug") String movieSlug);

    List<Notification> findAllByOrderByCreatedAtDesc();
}