package com.cinemas.service;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.CountryRequest;
import com.cinemas.exception.ConflictException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Country;
import com.cinemas.repository.CountryRepository;

@Service
@Transactional(readOnly = true)
public class CountryService {
    private final CountryRepository countries;
    public CountryService(CountryRepository countries) { this.countries=countries; }
    public List<Country> list() { return countries.findAll(Sort.by("name")); }
    @Transactional public Country create(CountryRequest request) {
        if (countries.existsBySlug(request.slug()) || countries.existsByNameIgnoreCase(request.name().trim())) throw new ConflictException("Country name or slug already exists");
        return countries.save(apply(new Country(),request));
    }
    @Transactional public Country update(Integer id, CountryRequest request) {
        var value=countries.findById(id).orElseThrow(() -> new NotFoundException("Country not found"));
        countries.findBySlug(request.slug()).filter(other -> !other.getId().equals(id)).ifPresent(other -> { throw new ConflictException("Country slug already exists"); });
        if (!value.getName().equalsIgnoreCase(request.name().trim()) && countries.existsByNameIgnoreCase(request.name().trim())) throw new ConflictException("Country name already exists");
        return countries.save(apply(value,request));
    }
    @Transactional public void delete(Integer id) { if (!countries.existsById(id)) throw new NotFoundException("Country not found"); countries.deleteById(id); }
    private Country apply(Country value, CountryRequest request) { value.setName(request.name().trim()); value.setSlug(request.slug().trim()); value.setCode(request.code()==null?null:request.code().trim().toUpperCase(java.util.Locale.ROOT)); return value; }
}
