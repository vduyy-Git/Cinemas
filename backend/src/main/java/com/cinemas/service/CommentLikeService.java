package com.cinemas.service;

import java.util.UUID;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.cinemas.exception.NotFoundException;
import com.cinemas.model.CommentLike;
import com.cinemas.repository.CommentLikeRepository;
import com.cinemas.repository.CommentRepository;
import com.cinemas.repository.ProfileRepository;

@Service
@Transactional(readOnly = true)
public class CommentLikeService {
    private final CommentLikeRepository likes; private final CommentRepository comments; private final ProfileRepository profiles;
    public CommentLikeService(CommentLikeRepository likes, CommentRepository comments, ProfileRepository profiles) { this.likes=likes; this.comments=comments; this.profiles=profiles; }
    public long count(Long movieId, Long commentId) {
        var comment=comments.findById(commentId).filter(value -> !value.isHidden() && value.getMovie().getId().equals(movieId)).orElseThrow(() -> new NotFoundException("Comment not found"));
        return likes.countByComment_Id(comment.getId());
    }
    @Transactional public void like(UUID userId, Long movieId, Long commentId) {
        var comment=comments.findById(commentId).filter(value -> !value.isHidden() && value.getMovie().getId().equals(movieId))
                .orElseThrow(() -> new NotFoundException("Comment not found"));
        if (likes.existsByUser_IdAndComment_Id(userId, commentId)) return;
        var user=profiles.findById(userId).orElseThrow(() -> new NotFoundException("Profile not found"));
        var item=new CommentLike(); item.setUser(user); item.setComment(comment); likes.save(item);
    }
    @Transactional public void unlike(UUID userId, Long movieId, Long commentId) {
        var comment=comments.findById(commentId).filter(value -> value.getMovie().getId().equals(movieId))
                .orElseThrow(() -> new NotFoundException("Comment not found"));
        var id=new com.cinemas.keys.CommentLikeId(userId,comment.getId());
        if (likes.existsById(id)) likes.deleteById(id);
    }
}
