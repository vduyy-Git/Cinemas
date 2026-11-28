package com.cinemas.service;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Rating;
import com.cinemas.repository.MovieRepository;
import com.cinemas.repository.ProfileRepository;
import com.cinemas.repository.RatingRepository;

@Service
@Transactional(readOnly = true)
public class RatingService {
    private final ProfileRepository profiles; private final MovieRepository movies; private final RatingRepository ratings;
    public RatingService(ProfileRepository profiles, MovieRepository movies, RatingRepository ratings) { this.profiles=profiles; this.movies=movies; this.ratings=ratings; }
    @Transactional public void rate(UUID userId, Long movieId, short score) {
        var user=profiles.findById(userId).orElseThrow(() -> new NotFoundException("User profile not found"));
        var movie=movies.findById(movieId).filter(m -> m.getStatus()==com.cinemas.enums.MovieStatus.published||m.getStatus()==com.cinemas.enums.MovieStatus.upcoming).orElseThrow(() -> new NotFoundException("Movie not found"));
        var id=new com.cinemas.keys.RatingId(userId,movieId); var value=ratings.findById(id).orElseGet(Rating::new);
        value.setUser(user); value.setMovie(movie); value.setScore(score); value.setCreatedAt(OffsetDateTime.now(ZoneOffset.UTC)); ratings.save(value);
    }
}
