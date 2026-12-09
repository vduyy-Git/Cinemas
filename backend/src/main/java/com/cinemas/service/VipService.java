package com.cinemas.service;

import com.cinemas.dtorequest.VipMovieRequest;
import com.cinemas.dtoresponse.*;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Profile;
import com.cinemas.model.VipMovie;
import com.cinemas.model.VipSubscription;
import com.cinemas.repository.ProfileRepository;
import com.cinemas.repository.VipMovieRepository;
import com.cinemas.repository.VipSubscriptionRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class VipService {
    private static final int VIP_DURATION_DAYS = 30;

    private final VipMovieRepository vipMovies;
    private final VipSubscriptionRepository subscriptions;
    private final ProfileRepository profiles;

    public VipService(
            VipMovieRepository vipMovies,
            VipSubscriptionRepository subscriptions,
            ProfileRepository profiles) {
        this.vipMovies = vipMovies;
        this.subscriptions = subscriptions;
        this.profiles = profiles;
    }

    // Lấy danh sách phim VIP (dùng gắn badge VIP ngoài trang chủ / danh sách phim)
    public List<VipMovieResponse> listVipMovies() {
        return vipMovies.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(VipMovieResponse::from)
                .toList();
    }

    // Kiểm tra quyền xem phim VIP của user hiện tại (khách chưa đăng nhập userId =
    // null)
    public VipAccessResponse checkMovieAccess(String movieSlug, String userId) {
        boolean isVipMovie = vipMovies.existsByMovieSlug(movieSlug);
        if (!isVipMovie) {
            return new VipAccessResponse(movieSlug, false, true);
        }
        if (userId == null || userId.isBlank()) {
            return new VipAccessResponse(movieSlug, true, false);
        }
        Profile profile = profiles.findById(UUID.fromString(userId)).orElse(null);
        boolean canWatch = profile != null && profile.isVipActive(); // Admin/Moderator tự động true
        return new VipAccessResponse(movieSlug, true, canWatch);
    }

    // User kích hoạt / gia hạn gói VIP 0đ (30 ngày)
    @Transactional
    public ProfileResponse subscribeFreeVip(String userId) {
        Profile profile = profiles.findById(UUID.fromString(userId))
                .orElseThrow(() -> new NotFoundException("Profile not found"));

        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        // Nếu đang còn hạn VIP thì cộng dồn thêm 30 ngày, nếu hết hạn thì tính từ hiện
        // tại
        OffsetDateTime baseStart = (profile.getVipExpiresAt() != null && profile.getVipExpiresAt().isAfter(now))
                ? profile.getVipExpiresAt()
                : now;
        OffsetDateTime newExpiry = baseStart.plusDays(VIP_DURATION_DAYS);

        profile.setVipExpiresAt(newExpiry);
        Profile savedProfile = profiles.save(profile);

        VipSubscription sub = new VipSubscription();
        sub.setUserId(profile.getId());
        sub.setPlanName("VIP 30 Ngày (0đ Trải Nghiệm)");
        sub.setPrice(BigDecimal.ZERO);
        sub.setDurationDays(VIP_DURATION_DAYS);
        sub.setStatus("completed");
        sub.setStartsAt(now);
        sub.setExpiresAt(newExpiry);
        subscriptions.save(sub);

        return ProfileResponse.from(savedProfile);
    }

    // Lịch sử đăng ký VIP của user
    public List<VipSubscriptionResponse> mySubscriptions(String userId) {
        return subscriptions.findByUserIdOrderByCreatedAtDesc(UUID.fromString(userId))
                .stream()
                .map(VipSubscriptionResponse::from)
                .toList();
    }

    // Admin thêm phim vào danh sách VIP
    @Transactional
    public VipMovieResponse addVipMovie(String adminId, VipMovieRequest request) {
        String slug = request.movieSlug().trim();
        if (vipMovies.existsByMovieSlug(slug)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Phim này đã có trong danh sách VIP.");
        }

        VipMovie movie = new VipMovie();
        movie.setMovieSlug(slug);
        movie.setMovieTitle(request.movieTitle().trim());
        movie.setPosterUrl(request.posterUrl() != null && !request.posterUrl().isBlank()
                ? request.posterUrl().trim()
                : null);
        movie.setAddedBy(UUID.fromString(adminId));
        return VipMovieResponse.from(vipMovies.save(movie));
    }

    // Admin gỡ phim khỏi danh sách VIP
    @Transactional
    public void removeVipMovie(Long id) {
        vipMovies.deleteById(id);
    }
}