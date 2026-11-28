package com.cinemas.service;

import java.util.List;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.dtorequest.PersonRequest;
import com.cinemas.dtoresponse.PersonResponse;
import com.cinemas.exception.ConflictException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Person;
import com.cinemas.repository.PersonRepository;

@Service
@Transactional(readOnly = true)
public class PersonService {
    private final PersonRepository people;
    public PersonService(PersonRepository people) { this.people = people; }
    public List<PersonResponse> list() { return people.findAll(Sort.by("name")).stream().map(PersonResponse::from).toList(); }
    public PersonResponse get(String slug) { return people.findBySlug(slug).map(PersonResponse::from)
            .orElseThrow(() -> new NotFoundException("Person not found")); }
    @Transactional
    public PersonResponse create(PersonRequest request) {
        if (people.findBySlug(request.slug()).isPresent()) throw new ConflictException("Person slug already exists");
        return PersonResponse.from(people.save(apply(new Person(), request)));
    }
    @Transactional
    public PersonResponse update(Long id, PersonRequest request) {
        Person person = people.findById(id).orElseThrow(() -> new NotFoundException("Person not found"));
        people.findBySlug(request.slug()).filter(other -> !other.getId().equals(id))
                .ifPresent(other -> { throw new ConflictException("Person slug already exists"); });
        return PersonResponse.from(people.save(apply(person, request)));
    }
    @Transactional
    public void delete(Long id) {
        if (!people.existsById(id)) throw new NotFoundException("Person not found");
        people.deleteById(id);
    }
    private Person apply(Person person, PersonRequest request) {
        person.setName(request.name().trim()); person.setSlug(request.slug().trim());
        person.setAvatarUrl(request.avatarUrl()); person.setBio(request.bio()); person.setBirthDate(request.birthDate());
        return person;
    }
}
