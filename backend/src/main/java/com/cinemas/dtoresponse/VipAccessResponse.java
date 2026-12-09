package com.cinemas.dtoresponse;

public record VipAccessResponse(
        String movieSlug,
        boolean vipMovie,
        boolean canWatch) {
}