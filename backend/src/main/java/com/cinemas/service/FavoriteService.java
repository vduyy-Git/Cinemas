package com.cinemas.service;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtoresponse.MovieResponse;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Favorite;
import com.cinemas.repository.FavoriteRepository;
import com.cinemas.repository.MovieRepository;
import com.cinemas.repository.ProfileRepository;

@Service
@Transactional(readOnly = true)
public class FavoriteService {
    private final ProfileRepository profiles; private final MovieRepository movies; private final FavoriteRepository favorites;
    public FavoriteService(ProfileRepository profiles, MovieRepository movies, FavoriteRepository favorites) { this.profiles=profiles; this.movies=movies; this.favorites=favorites; }
    public List<MovieResponse> list(UUID userId) { return favorites.findByUser_IdOrderByCreatedAtDesc(userId).stream().map(f -> MovieResponse.from(f.getMovie())).toList(); }
    @Transactional public void add(UUID userId, Long movieId) {
        if (favorites.existsByUser_IdAndMovie_Id(userId,movieId)) return;
        var user=profiles.findById(userId).orElseThrow(() -> new NotFoundException("User profile not found"));
        var movie=movies.findById(movieId).filter(m -> m.getStatus()==com.cinemas.enums.MovieStatus.published||m.getStatus()==com.cinemas.enums.MovieStatus.upcoming).orElseThrow(() -> new NotFoundException("Movie not found"));
        var item=new Favorite(); item.setUser(user); item.setMovie(movie); item.setCreatedAt(OffsetDateTime.now(ZoneOffset.UTC)); favorites.save(item);
    }
    @Transactional public void remove(UUID userId, Long movieId) { favorites.deleteByUser_IdAndMovie_Id(userId,movieId); }
}
