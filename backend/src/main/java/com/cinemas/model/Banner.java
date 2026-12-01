package com.cinemas.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "banners")
@Getter
@Setter
@NoArgsConstructor
public class Banner {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(name = "movie_slug", nullable = false)
    private String movieSlug;

    @Column(nullable = false)
    private String title;

    private String subtitle;

    @Column(name = "genre_text")
    private String genreText;

    @Column(name = "rank_text")
    private String rankText;

    @Column(name = "age_rating")
    private String ageRating = "T13";

    private String description;

    @Column(name = "backdrop_url", nullable = false)
    private String backdropUrl;

    @Column(name = "trailer_url")
    private String trailerUrl;

    @Column(name = "sort_order")
    private Integer sortOrder = 0;

    @Column(name = "is_active", nullable = false)
    private boolean active = true;
}
