package com.cinemas.service;

import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.MoviePersonRequest;
import com.cinemas.dtoresponse.MoviePersonResponse;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.MoviePerson;
import com.cinemas.repository.MoviePersonRepository;
import com.cinemas.repository.MovieRepository;
import com.cinemas.repository.PersonRepository;

@Service
@Transactional(readOnly = true)
public class MoviePersonService {
    private final MoviePersonRepository credits;
    private final MovieRepository movies;
    private final PersonRepository people;
    public MoviePersonService(MoviePersonRepository credits, MovieRepository movies, PersonRepository people) {
        this.credits = credits; this.movies = movies; this.people = people;
    }
    public List<MoviePersonResponse> byMovie(Long movieId) {
        movies.findById(movieId).filter(movie -> movie.getStatus() == com.cinemas.enums.MovieStatus.published
                || movie.getStatus() == com.cinemas.enums.MovieStatus.upcoming)
                .orElseThrow(() -> new NotFoundException("Movie not found"));
        return credits.findByMovie_IdOrderBySortOrderAsc(movieId).stream().map(MoviePersonResponse::from).toList();
    }
    @Transactional
    public MoviePersonResponse add(Long movieId, MoviePersonRequest request) {
        var movie = movies.findById(movieId).orElseThrow(() -> new NotFoundException("Movie not found"));
        var person = people.findById(request.personId()).orElseThrow(() -> new NotFoundException("Person not found"));
        var id = new com.cinemas.keys.MoviePersonId(movieId, request.personId(), request.role());
        var item = credits.findById(id).orElseGet(MoviePerson::new);
        item.setMovie(movie); item.setPerson(person); item.setRole(request.role());
        item.setCharacterName(request.characterName()); item.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        return MoviePersonResponse.from(credits.save(item));
    }
    @Transactional
    public void remove(Long movieId, Long personId, com.cinemas.enums.PersonRole role) {
        var id = new com.cinemas.keys.MoviePersonId(movieId, personId, role);
        if (!credits.existsById(id)) throw new NotFoundException("Movie credit not found");
        credits.deleteById(id);
    }
}
