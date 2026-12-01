package com.cinemas.model;
import com.cinemas.keys.CommentLikeId;
import jakarta.persistence.*;
import lombok.*;
@Entity
@Table(name="comment_likes")
@IdClass(CommentLikeId.class)
@Getter
@Setter
@NoArgsConstructor
public class CommentLike {
    @Id
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    @JoinColumn(name="user_id", nullable=false)
    private Profile user;
    @Id
    @ManyToOne(fetch=FetchType.LAZY, optional=false)
    @JoinColumn(name="comment_id", nullable=false)
    private Comment comment;
}



