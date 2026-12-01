package com.cinemas.service;

import com.cinemas.dtoresponse.RatingResponse;
import com.cinemas.exception.BadRequestException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Rating;
import com.cinemas.repository.ProfileRepository;
import com.cinemas.repository.RatingRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class RatingService {
    private final ProfileRepository profiles;
    private final RatingRepository ratings;

    public RatingService(ProfileRepository profiles, RatingRepository ratings) {
        this.profiles = profiles;
        this.ratings = ratings;
    }

    @Transactional
    public RatingResponse rate(String userId, String movieSlug, short score) {
        if (score < 1 || score > 10) throw new BadRequestException("Score must be between 1 and 10");
        movieSlug = movieSlug.trim();
        UUID id = UUID.fromString(userId);
        var user = profiles.findById(id).orElseThrow(() -> new NotFoundException("Profile not found"));
        var rating = ratings.findById(new com.cinemas.keys.RatingId(id, movieSlug))
                .orElseGet(Rating::new);
        rating.setUser(user);
        rating.setMovieSlug(movieSlug.trim());
        rating.setScore(score);
        ratings.saveAndFlush(rating);
        double average = ratings.averageScoreForMovie(movieSlug);
        long count = ratings.countByMovieSlug(movieSlug);
        return new RatingResponse(movieSlug, score, average, count);
    }

    public RatingResponse summary(String movieSlug) {
        long count = ratings.countByMovieSlug(movieSlug);
        double average = ratings.averageScoreForMovie(movieSlug);
        return new RatingResponse(movieSlug, null, average, count);
    }
}
