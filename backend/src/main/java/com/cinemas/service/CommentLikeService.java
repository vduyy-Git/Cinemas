package com.cinemas.service;

import com.cinemas.exception.ForBiddenException;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.CommentLike;
import com.cinemas.repository.CommentLikeRepository;
import com.cinemas.repository.CommentRepository;
import com.cinemas.repository.ProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.UUID;

@Service
@Transactional(readOnly = true)
public class CommentLikeService {
    private final CommentLikeRepository likes;
    private final CommentRepository comments;
    private final ProfileRepository profiles;

    public CommentLikeService(CommentLikeRepository likes, CommentRepository comments, ProfileRepository profiles) {
        this.likes = likes;
        this.comments = comments;
        this.profiles = profiles;
    }

    public long count(Long commentId) {
        comments.findById(commentId).filter(comment -> !comment.isHidden())
                .orElseThrow(() -> new NotFoundException("Comment not found"));
        return likes.countByComment_Id(commentId);
    }

    public boolean isLiked(String userId, Long commentId) {
        comments.findById(commentId).filter(comment -> !comment.isHidden())
                .orElseThrow(() -> new NotFoundException("Comment not found"));
        return likes.existsByUser_IdAndComment_Id(UUID.fromString(userId), commentId);
    }

    @Transactional
    public void like(String userId, Long commentId) {
        UUID id = UUID.fromString(userId);
        var user = profiles.findById(id).orElseThrow(() -> new NotFoundException("Profile not found"));
        if (user.isBanned()) throw new ForBiddenException("This account cannot like comments");
        var comment = comments.findById(commentId).filter(value -> !value.isHidden())
                .orElseThrow(() -> new NotFoundException("Comment not found"));
        if (!likes.existsByUser_IdAndComment_Id(id, commentId)) {
            var like = new CommentLike();
            like.setUser(user);
            like.setComment(comment);
            likes.save(like);
        }
    }

    @Transactional
    public void unlike(String userId, Long commentId) {
        likes.deleteByUser_IdAndComment_Id(UUID.fromString(userId), commentId);
    }
}
