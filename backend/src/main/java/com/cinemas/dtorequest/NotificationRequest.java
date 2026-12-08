package com.cinemas.dtorequest;

import jakarta.validation.constraints.NotBlank;

public record NotificationRequest(
                @NotBlank(message = "Tiêu đề không được để trống") String title,
                @NotBlank(message = "Nội dung không được để trống") String body,
                String link,
                String movieSlug) {
}