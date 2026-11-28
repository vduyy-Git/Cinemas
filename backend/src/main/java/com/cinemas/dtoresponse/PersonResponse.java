package com.cinemas.dtoresponse;

import java.time.LocalDate;
import com.cinemas.model.Person;

public record PersonResponse(Long id, String name, String slug, String avatarUrl, String bio, LocalDate birthDate) {
    public static PersonResponse from(Person person) {
        return new PersonResponse(person.getId(), person.getName(), person.getSlug(), person.getAvatarUrl(),
                person.getBio(), person.getBirthDate());
    }
}
