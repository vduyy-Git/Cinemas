package com.cinemas.model;

import com.cinemas.enums.UserRole;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@Entity
@Table(name = "profiles")
@Getter
@Setter
@NoArgsConstructor
public class Profile {
    @Id
    @Column(columnDefinition = "uuid")
    private UUID id;

    @Column(unique = true)
    private String username;

    @Column(name = "display_name")
    private String displayName;

    @Column(name = "avatar_url")
    private String avatarUrl;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, columnDefinition = "user_role")
    private UserRole role = UserRole.user;

    @Column(name = "is_banned", nullable = false)
    private boolean banned;

    @Column(name = "vip_expires_at")
    private OffsetDateTime vipExpiresAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private OffsetDateTime updatedAt;

    public boolean isStaff() {
        return role == UserRole.admin || role == UserRole.moderator;
    }

    public boolean isVipActive() {
        return isStaff() || (vipExpiresAt != null && vipExpiresAt.isAfter(OffsetDateTime.now(ZoneOffset.UTC)));
    }

    @PrePersist
    void setCreationTimestamps() {
        OffsetDateTime now = OffsetDateTime.now(ZoneOffset.UTC);
        if (createdAt == null)
            createdAt = now;
        if (updatedAt == null)
            updatedAt = now;
    }

    @PreUpdate
    void setUpdateTimestamp() {
        updatedAt = OffsetDateTime.now(ZoneOffset.UTC);
    }
}