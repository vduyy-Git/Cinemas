package com.cinemas.model;
import com.cinemas.keys.FavoriteId;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

@Entity
@Table(name = "favorites")
@IdClass(FavoriteId.class)
@Getter @Setter @NoArgsConstructor
public class Favorite {
    @Id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private Profile user;

    @Id
    @Column(name = "movie_slug", nullable = false)
    private String movieSlug;

    @Column(name = "movie_title", nullable = false)
    private String movieTitle;

    @Column(name = "poster_url")
    private String posterUrl;

    @Column(name = "release_year")
    private Integer releaseYear;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    void setCreatedAt() {
        if (createdAt == null) createdAt = OffsetDateTime.now(ZoneOffset.UTC);
    }
}
