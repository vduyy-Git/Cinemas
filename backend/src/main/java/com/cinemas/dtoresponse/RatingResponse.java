package com.cinemas.dtoresponse;

public record RatingResponse(String movieSlug, Short score, double averageScore, long ratingCount) { }
