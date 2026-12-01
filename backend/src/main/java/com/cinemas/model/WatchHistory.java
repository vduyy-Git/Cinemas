package com.cinemas.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

@Entity
@Table(name = "watch_history", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "movie_slug"}))
@Getter @Setter @NoArgsConstructor
public class WatchHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private Profile user;

    @Column(name = "movie_slug", nullable = false)
    private String movieSlug;

    @Column(name = "movie_title", nullable = false)
    private String movieTitle;

    @Column(name = "poster_url")
    private String posterUrl;

    @Column(name = "episode_slug", nullable = false)
    private String episodeSlug = "full";

    @Column(name = "episode_name")
    private String episodeName;

    @Column(name = "progress_seconds", nullable = false)
    private Integer progressSeconds = 0;

    @Column(name = "duration_seconds")
    private Integer durationSeconds = 0;

    @Column(name = "is_completed", nullable = false)
    private boolean completed;

    @Column(name = "last_watched_at", nullable = false)
    private OffsetDateTime lastWatchedAt;

    @PrePersist
    void setLastWatchedAt() {
        if (lastWatchedAt == null) lastWatchedAt = OffsetDateTime.now(ZoneOffset.UTC);
    }
}
