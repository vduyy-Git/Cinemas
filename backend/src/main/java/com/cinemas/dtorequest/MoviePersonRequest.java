package com.cinemas.dtorequest;

import com.cinemas.enums.PersonRole;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record MoviePersonRequest(@NotNull Long personId, @NotNull PersonRole role,
        @Size(max = 255) String characterName, Integer sortOrder) { }
