package com.cinemas.service;

import com.cinemas.dtorequest.ReportRequest;
import com.cinemas.dtoresponse.ReportResponse;
import com.cinemas.enums.ReportStatus;
import com.cinemas.exception.BadRequestException;
import com.cinemas.exception.ConflictException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Report;
import com.cinemas.repository.CommentRepository;
import com.cinemas.repository.ProfileRepository;
import com.cinemas.repository.ReportRepository;
import com.cinemas.repository.UserCommentBanRepository;
import com.cinemas.model.UserCommentBan;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class ReportService {
    private final ReportRepository reports;
    private final ProfileRepository profiles;
    private final CommentRepository comments;
    private final UserCommentBanRepository commentBans;

    public ReportService(ReportRepository reports, ProfileRepository profiles, CommentRepository comments,
            UserCommentBanRepository commentBans) {
        this.reports = reports;
        this.profiles = profiles;
        this.comments = comments;
        this.commentBans = commentBans;
    }

    @Transactional
    public ReportResponse create(String userId, ReportRequest request) {
        if ((request.movieSlug() == null || request.movieSlug().isBlank())
                && (request.episodeSlug() == null || request.episodeSlug().isBlank())
                && request.commentId() == null) {
            throw new BadRequestException("A report must reference a movie, episode, or comment");
        }

        var report = new Report();
        report.setUser(profiles.findById(UUID.fromString(userId))
                .orElseThrow(() -> new NotFoundException("Profile not found")));

        String movieSlug = trimToNull(request.movieSlug());
        if (request.commentId() != null) {
            var comment = comments.findById(request.commentId())
                    .orElseThrow(() -> new NotFoundException("Comment not found"));
            if (movieSlug != null && !movieSlug.equals(comment.getMovieSlug())) {
                throw new BadRequestException("The reported comment belongs to another movie");
            }
            report.setComment(comment);
            if (movieSlug == null) movieSlug = comment.getMovieSlug();
        }

        report.setMovieSlug(movieSlug);
        report.setEpisodeSlug(trimToNull(request.episodeSlug()));
        report.setReason(request.reason().trim());
        report.setStatus(ReportStatus.pending);
        return ReportResponse.from(reports.save(report));
    }

    public Page<ReportResponse> list(ReportStatus status, int page, int size) {
        Pageable pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Report> results = status == null
                ? reports.findAllByOrderByCreatedAtDesc(pageable)
                : reports.findByStatusOrderByCreatedAtDesc(status, pageable);
        return results.map(ReportResponse::from);
    }

    @Transactional
    public ReportResponse updateStatus(Long id, ReportStatus status) {
        Report report = reports.findById(id).orElseThrow(() -> new NotFoundException("Report not found"));
        report.setStatus(status);
        return ReportResponse.from(reports.save(report));
    }

    @Transactional
    public void banComment(Long reportId, String bannedById) {
        Report report = reports.findById(reportId)
                .orElseThrow(() -> new NotFoundException("Report not found"));
        if (report.getComment() == null) {
            throw new BadRequestException("This report does not reference a comment");
        }

        var user = report.getComment().getUser();
        var bannedBy = profiles.findById(UUID.fromString(bannedById))
                .orElseThrow(() -> new NotFoundException("Profile not found"));
        commentBans.findActiveBan(user.getId(), OffsetDateTime.now(ZoneOffset.UTC))
                .ifPresent(ban -> {
                    throw new ConflictException("This user is already banned from commenting");
                });

        var ban = new UserCommentBan();
        ban.setUser(user);
        ban.setBannedBy(bannedBy);
        ban.setReport(report);
        ban.setReason(report.getReason());
        ban.setActive(true);
        commentBans.save(ban);

        report.setStatus(ReportStatus.resolved);
        reports.save(report);
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
