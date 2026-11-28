package com.cinemas.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cinemas.dtoresponse.CollectionResponse;
import com.cinemas.dtorequest.CollectionRequest;
import com.cinemas.exception.ConflictException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Collection;
import com.cinemas.repository.CollectionRepository;

@Service
@Transactional(readOnly = true)
public class CollectionService {
    private final CollectionRepository collections;
    public CollectionService(CollectionRepository collections) { this.collections = collections; }

    public List<CollectionResponse> active() {
        return collections.findByActiveTrueOrderBySortOrderAsc().stream().map(CollectionResponse::from).toList();
    }

    public CollectionResponse getActive(String slug) {
        return collections.findBySlug(slug).filter(Collection::isActive).map(CollectionResponse::from)
                .orElseThrow(() -> new NotFoundException("Collection not found"));
    }

    public List<CollectionResponse> all() {
        return collections.findAll(Sort.by("sortOrder")).stream().map(CollectionResponse::from).toList();
    }

    @Transactional
    public CollectionResponse create(CollectionRequest request) {
        if (collections.findBySlug(request.slug()).isPresent()) throw new ConflictException("Collection slug already exists");
        Collection value = new Collection();
        return CollectionResponse.from(collections.save(apply(value, request)));
    }

    @Transactional
    public CollectionResponse update(Integer id, CollectionRequest request) {
        Collection value = collections.findById(id).orElseThrow(() -> new NotFoundException("Collection not found"));
        collections.findBySlug(request.slug()).filter(other -> !other.getId().equals(id))
                .ifPresent(other -> { throw new ConflictException("Collection slug already exists"); });
        return CollectionResponse.from(collections.save(apply(value, request)));
    }

    @Transactional
    public void delete(Integer id) {
        if (!collections.existsById(id)) throw new NotFoundException("Collection not found");
        collections.deleteById(id);
    }

    private Collection apply(Collection value, CollectionRequest request) {
        value.setName(request.name().trim());
        value.setSlug(request.slug().trim());
        value.setDescription(request.description());
        value.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        value.setActive(request.active() == null || request.active());
        return value;
    }
}
