package com.cinemas.model;
import com.cinemas.keys.RatingId;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;

@Entity
@Table(name = "ratings")
@IdClass(RatingId.class)
@Getter @Setter @NoArgsConstructor
public class Rating {
    @Id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private Profile user;

    @Id
    @Column(name = "movie_slug", nullable = false)
    private String movieSlug;

    @Column(nullable = false)
    private Short score;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @PrePersist
    void setCreatedAt() {
        if (createdAt == null) createdAt = OffsetDateTime.now(ZoneOffset.UTC);
    }
}
