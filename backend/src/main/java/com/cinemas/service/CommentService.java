package com.cinemas.service;

import com.cinemas.dtorequest.CommentRequest;
import com.cinemas.dtoresponse.CommentResponse;
import com.cinemas.enums.UserRole;
import com.cinemas.exception.BadRequestException;
import com.cinemas.exception.ConflictException;
import com.cinemas.exception.ForBiddenException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.Comment;
import com.cinemas.model.UserCommentBan;
import com.cinemas.repository.CommentRepository;
import com.cinemas.repository.ProfileRepository;
import com.cinemas.repository.UserCommentBanRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class CommentService {
    private final CommentRepository comments;
    private final ProfileRepository profiles;
    private final UserCommentBanRepository commentBans;

    public CommentService(CommentRepository comments, ProfileRepository profiles,
            UserCommentBanRepository commentBans) {
        this.comments = comments;
        this.profiles = profiles;
        this.commentBans = commentBans;
    }

    public Page<CommentResponse> list(String movieSlug, String episodeSlug, int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Comment> result = episodeSlug == null || episodeSlug.isBlank()
                ? comments.findByMovieSlugAndHiddenFalseAndParentIsNullOrderByCreatedAtDesc(movieSlug, pageable)
                : comments.findByMovieSlugAndEpisodeSlugAndHiddenFalseAndParentIsNullOrderByCreatedAtDesc(
                        movieSlug, episodeSlug, pageable);
        return result.map(CommentResponse::from);
    }

    public Page<CommentResponse> replies(Long parentId, int page, int size) {
        var pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
                Sort.by(Sort.Direction.ASC, "createdAt"));
        return comments.findByParent_IdAndHiddenFalseOrderByCreatedAtAsc(parentId, pageable)
                .map(CommentResponse::from);
    }

    @Transactional
    public CommentResponse create(String userId, String movieSlug, CommentRequest request) {
        var user = profiles.findById(UUID.fromString(userId))
                .orElseThrow(() -> new NotFoundException("Profile not found"));
        if (user.isBanned()) throw new ForBiddenException("This account cannot post comments");
        commentBans.findActiveBan(user.getId(), OffsetDateTime.now(ZoneOffset.UTC))
                .ifPresent(ban -> {
                    String reason = ban.getReason() == null || ban.getReason().isBlank()
                            ? ""
                            : ": " + ban.getReason();
                    throw new ForBiddenException("Tài khoản của bạn đã bị khóa bình luận" + reason);
                });

        Comment parent = null;
        if (request.parentId() != null) {
            parent = comments.findById(request.parentId())
                    .orElseThrow(() -> new NotFoundException("Parent comment not found"));
            if (parent.isHidden() || !parent.getMovieSlug().equals(movieSlug)) {
                throw new BadRequestException("Parent comment does not belong to this movie");
            }
            if (request.episodeSlug() != null && !request.episodeSlug().equals(parent.getEpisodeSlug())) {
                throw new BadRequestException("Parent comment belongs to another episode");
            }
        }

        var comment = new Comment();
        comment.setUser(user);
        comment.setMovieSlug(movieSlug);
        comment.setEpisodeSlug(trimToNull(request.episodeSlug()));
        comment.setParent(parent);
        comment.setContent(request.content().trim());
        return CommentResponse.from(comments.save(comment));
    }

    @Transactional
    public void delete(String userId, Long commentId) {
        UUID id = UUID.fromString(userId);
        Comment comment = comments.findById(commentId)
                .orElseThrow(() -> new NotFoundException("Comment not found"));
        var actor = profiles.findById(id).orElseThrow(() -> new NotFoundException("Profile not found"));
        boolean isStaff = actor.getRole() == UserRole.admin || actor.getRole() == UserRole.moderator;
        if (!isStaff && !comment.getUser().getId().equals(id)) {
            throw new ForBiddenException("You can only delete your own comments");
        }
        comments.delete(comment);
    }

    @Transactional
    public void banAuthor(String staffUserId, Long commentId) {
        UUID staffId = UUID.fromString(staffUserId);
        Comment comment = comments.findById(commentId)
                .orElseThrow(() -> new NotFoundException("Comment not found"));
        var staff = profiles.findById(staffId)
                .orElseThrow(() -> new NotFoundException("Profile not found"));
        boolean isStaff = staff.getRole() == UserRole.admin || staff.getRole() == UserRole.moderator;
        if (!isStaff) {
            throw new ForBiddenException("Only admin or moderator can block comments");
        }

        var author = comment.getUser();
        commentBans.findActiveBan(author.getId(), OffsetDateTime.now(ZoneOffset.UTC))
                .ifPresent(ban -> {
                    throw new ConflictException("This user is already banned from commenting");
                });

        var ban = new UserCommentBan();
        ban.setUser(author);
        ban.setBannedBy(staff);
        ban.setReason("Bị khóa bình luận bởi quản trị viên");
        ban.setActive(true);
        commentBans.save(ban);
    }

    private String trimToNull(String value) {
        if (value == null) return null;
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
