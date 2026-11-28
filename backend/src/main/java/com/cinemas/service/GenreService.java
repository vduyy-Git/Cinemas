package com.cinemas.service;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.GenreRequest;
import com.cinemas.exception.ConflictException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Genre;
import com.cinemas.repository.GenreRepository;

@Service
@Transactional(readOnly = true)
public class GenreService {
    private final GenreRepository genres;
    public GenreService(GenreRepository genres) { this.genres=genres; }
    public List<Genre> list() { return genres.findAll(Sort.by("name")); }
    @Transactional public Genre create(GenreRequest request) {
        if (genres.existsBySlug(request.slug()) || genres.existsByNameIgnoreCase(request.name().trim())) throw new ConflictException("Genre name or slug already exists");
        var value=new Genre(); value.setName(request.name().trim()); value.setSlug(request.slug().trim()); return genres.save(value);
    }
    @Transactional public Genre update(Integer id, GenreRequest request) {
        var value=genres.findById(id).orElseThrow(() -> new NotFoundException("Genre not found"));
        genres.findBySlug(request.slug()).filter(other -> !other.getId().equals(id)).ifPresent(other -> { throw new ConflictException("Genre slug already exists"); });
        if (!value.getName().equalsIgnoreCase(request.name().trim()) && genres.existsByNameIgnoreCase(request.name().trim())) throw new ConflictException("Genre name already exists");
        value.setName(request.name().trim()); value.setSlug(request.slug().trim()); return genres.save(value);
    }
    @Transactional public void delete(Integer id) { if (!genres.existsById(id)) throw new NotFoundException("Genre not found"); genres.deleteById(id); }
}
