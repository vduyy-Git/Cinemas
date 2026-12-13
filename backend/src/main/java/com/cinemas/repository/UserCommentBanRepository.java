package com.cinemas.repository;

import com.cinemas.model.UserCommentBan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

public interface UserCommentBanRepository extends JpaRepository<UserCommentBan, Long> {
    @Query("""
            select ban
            from UserCommentBan ban
            where ban.user.id = :userId
              and ban.active = true
              and (ban.expiresAt is null or ban.expiresAt > :now)
            order by ban.createdAt desc
            """)
    Optional<UserCommentBan> findActiveBan(@Param("userId") UUID userId,
            @Param("now") OffsetDateTime now);
}
