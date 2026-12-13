package com.cinemas;

import com.cinemas.dtorequest.CommentRequest;
import com.cinemas.exception.ForBiddenException;
import com.cinemas.model.Profile;
import com.cinemas.model.UserCommentBan;
import com.cinemas.repository.CommentRepository;
import com.cinemas.repository.ProfileRepository;
import com.cinemas.repository.UserCommentBanRepository;
import com.cinemas.service.CommentService;
import org.junit.jupiter.api.Test;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class CommentServiceTest {
    @Test
    void blocksCommentWhenUserHasActiveCommentBan() {
        var comments = mock(CommentRepository.class);
        var profiles = mock(ProfileRepository.class);
        var commentBans = mock(UserCommentBanRepository.class);
        var service = new CommentService(comments, profiles, commentBans);

        UUID userId = UUID.randomUUID();
        var profile = new Profile();
        profile.setId(userId);
        profile.setBanned(false);

        var ban = new UserCommentBan();
        ban.setReason("Spam / Quảng cáo");

        when(profiles.findById(userId)).thenReturn(Optional.of(profile));
        when(commentBans.findActiveBan(eq(userId), any(OffsetDateTime.class)))
                .thenReturn(Optional.of(ban));

        var error = assertThrows(ForBiddenException.class,
                () -> service.create(userId.toString(), "movie-slug",
                        new CommentRequest(null, null, "Test comment")));

        assertEquals("Tài khoản của bạn đã bị khóa bình luận: Spam / Quảng cáo", error.getMessage());
    }
}
