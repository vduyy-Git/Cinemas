package com.cinemas.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@Entity
@Table(name = "vip_movies")
@Getter
@Setter
@NoArgsConstructor
public class VipMovie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "movie_slug", nullable = false, unique = true)
    private String movieSlug;

    @Column(name = "movie_title", nullable = false)
    private String movieTitle;

    @Column(name = "poster_url")
    private String posterUrl;

    @Column(name = "added_by", columnDefinition = "uuid")
    private UUID addedBy;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null)
            createdAt = OffsetDateTime.now(ZoneOffset.UTC);
    }
}