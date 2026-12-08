package com.cinemas.service;

import com.cinemas.dtorequest.NotificationRequest;
import com.cinemas.dtoresponse.NotificationResponse;
import com.cinemas.model.Notification;
import com.cinemas.repository.NotificationRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Service
public class NotificationService {
    private final NotificationRepository repository;

    public NotificationService(NotificationRepository repository) {
        this.repository = repository;
    }

    public List<NotificationResponse> listActiveForMovie(String movieSlug) {
        return repository.findActiveForMovie(movieSlug)
                .stream()
                .map(NotificationResponse::from)
                .toList();
    }

    public List<NotificationResponse> listAllForAdmin() {
        return repository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(NotificationResponse::from)
                .toList();
    }

    @Transactional
    public NotificationResponse send(String adminId, NotificationRequest request) {
        Notification notification = new Notification();
        notification.setAuthorId(UUID.fromString(adminId));
        notification.setTitle(request.title().trim());
        notification.setBody(request.body().trim());
        notification.setLink(request.link() != null && !request.link().isBlank() ? request.link().trim() : null);
        notification.setMovieSlug(
                request.movieSlug() != null && !request.movieSlug().isBlank() ? request.movieSlug().trim() : null);
        notification.setActive(true);
        return NotificationResponse.from(repository.save(notification));
    }

    @Transactional
    public NotificationResponse toggleActive(Long id) {
        Notification notification = repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Không tìm thấy thông báo"));
        notification.setActive(!notification.isActive());
        return NotificationResponse.from(repository.save(notification));
    }

    @Transactional
    public void delete(Long id) {
        repository.deleteById(id);
    }
}