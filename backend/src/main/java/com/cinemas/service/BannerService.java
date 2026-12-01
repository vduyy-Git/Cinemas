package com.cinemas.service;

import com.cinemas.dtorequest.BannerRequest;
import com.cinemas.dtoresponse.BannerResponse;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Banner;
import com.cinemas.repository.BannerRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class BannerService {
    private final BannerRepository banners;

    public BannerService(BannerRepository banners) {
        this.banners = banners;
    }

    public List<BannerResponse> active() {
        return banners.findByActiveTrueOrderBySortOrderAsc().stream().map(BannerResponse::from).toList();
    }

    public List<BannerResponse> all() {
        return banners.findAll(Sort.by(Sort.Direction.ASC, "sortOrder")).stream()
                .map(BannerResponse::from).toList();
    }

    @Transactional
    public BannerResponse create(BannerRequest request) {
        return BannerResponse.from(banners.save(apply(new Banner(), request)));
    }

    @Transactional
    public BannerResponse update(Integer id, BannerRequest request) {
        Banner banner = banners.findById(id).orElseThrow(() -> new NotFoundException("Banner not found"));
        return BannerResponse.from(banners.save(apply(banner, request)));
    }

    @Transactional
    public void delete(Integer id) {
        if (!banners.existsById(id)) throw new NotFoundException("Banner not found");
        banners.deleteById(id);
    }

    private Banner apply(Banner value, BannerRequest request) {
        value.setMovieSlug(request.movieSlug().trim());
        value.setTitle(request.title().trim());
        value.setSubtitle(trimToNull(request.subtitle()));
        value.setGenreText(trimToNull(request.genreText()));
        value.setRankText(trimToNull(request.rankText()));
        value.setAgeRating(request.ageRating() == null || request.ageRating().isBlank()
                ? "T13" : request.ageRating().trim());
        value.setDescription(trimToNull(request.description()));
        value.setBackdropUrl(request.backdropUrl().trim());
        value.setTrailerUrl(trimToNull(request.trailerUrl()));
        value.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        if (request.active() != null) value.setActive(request.active());
        return value;
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
