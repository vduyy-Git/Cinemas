package com.cinemas.repository;

import com.cinemas.model.Notification;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface NotificationRepository extends JpaRepository<Notification, Long> {
    Page<Notification> findByUser_IdOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    long countByUser_IdAndReadFalse(UUID userId);

    Optional<Notification> findByIdAndUser_Id(Long id, UUID userId);

    Page<Notification> findByUser_IdAndReadFalseOrderByCreatedAtDesc(UUID userId, Pageable pageable);

    long countByUser_Id(UUID userId);

    void deleteByIdAndUser_Id(Long id, UUID userId);
}


