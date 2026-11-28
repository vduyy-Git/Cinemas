package com.cinemas.dtorequest;

import jakarta.validation.constraints.Size;

public record ProfileRequest(@Size(max = 80) String displayName, @Size(max = 2048) String avatarUrl) { }
