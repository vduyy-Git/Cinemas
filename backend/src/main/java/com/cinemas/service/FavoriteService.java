package com.cinemas.service;

import com.cinemas.dtoresponse.FavoriteResponse;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Favorite;
import com.cinemas.repository.FavoriteRepository;
import com.cinemas.repository.ProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class FavoriteService {
    private final ProfileRepository profiles;
    private final FavoriteRepository favorites;

    public FavoriteService(ProfileRepository profiles, FavoriteRepository favorites) {
        this.profiles = profiles;
        this.favorites = favorites;
    }

    public List<FavoriteResponse> list(String userId) {
        return favorites.findByUser_IdOrderByCreatedAtDesc(UUID.fromString(userId)).stream()
                .map(FavoriteResponse::from).toList();
    }

    @Transactional
    public FavoriteResponse add(String userId, String movieSlug, String movieTitle, String posterUrl, Integer releaseYear) {
        movieSlug = movieSlug.trim();
        UUID id = UUID.fromString(userId);
        var user = profiles.findById(id).orElseThrow(() -> new NotFoundException("Profile not found"));
        var existing = favorites.findById(new com.cinemas.keys.FavoriteId(id, movieSlug));
        if (existing.isPresent()) return FavoriteResponse.from(existing.get());

        var favorite = new Favorite();
        favorite.setUser(user);
        favorite.setMovieSlug(movieSlug);
        favorite.setMovieTitle(movieTitle == null || movieTitle.isBlank() ? movieSlug : movieTitle.trim());
        favorite.setPosterUrl(trimToNull(posterUrl));
        favorite.setReleaseYear(releaseYear);
        return FavoriteResponse.from(favorites.save(favorite));
    }

    @Transactional
    public void remove(String userId, String movieSlug) {
        favorites.deleteByUser_IdAndMovieSlug(UUID.fromString(userId), movieSlug);
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
