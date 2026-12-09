package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotBlank;

public record VipMovieRequest(
        @NotBlank(message = "Slug phim không được để trống") String movieSlug,
        @NotBlank(message = "Tên phim không được để trống") String movieTitle,
        String posterUrl) {
}