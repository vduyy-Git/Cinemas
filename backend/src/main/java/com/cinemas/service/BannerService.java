package com.cinemas.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.cinemas.dtoresponse.BannerResponse;
import com.cinemas.dtorequest.BannerRequest;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Banner;
import com.cinemas.repository.BannerRepository;
import com.cinemas.repository.MovieRepository;

@Service
@Transactional(readOnly = true)
public class BannerService {
    private final BannerRepository banners;
    private final MovieRepository movies;

    public BannerService(BannerRepository banners, MovieRepository movies) {
        this.banners = banners;
        this.movies = movies;
    }

    public List<BannerResponse> active() {
        return banners.findByActiveTrueOrderBySortOrderAsc().stream().map(BannerResponse::from).toList();
    }

    public List<BannerResponse> all() {
        return banners.findAll(Sort.by("sortOrder")).stream().map(BannerResponse::from).toList();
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

    private Banner apply(Banner banner, BannerRequest request) {
        banner.setImageUrl(request.imageUrl().trim());
        banner.setTitle(request.title());
        banner.setLink(request.link());
        banner.setSortOrder(request.sortOrder() == null ? 0 : request.sortOrder());
        banner.setActive(request.active() == null || request.active());
        banner.setMovie(request.movieId() == null ? null : movies.findById(request.movieId())
                .orElseThrow(() -> new NotFoundException("Movie not found")));
        return banner;
    }
}
