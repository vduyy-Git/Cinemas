package com.cinemas.repository;

import com.cinemas.enums.UserRole;
import com.cinemas.model.Profile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ProfileRepository extends JpaRepository<Profile, UUID> {
    Optional<Profile> findByUsername(String username);

    boolean existsByUsernameIgnoreCase(String username);

    Page<Profile> findByRole(UserRole role, Pageable pageable);

    Page<Profile> findByBannedTrue(Pageable pageable);

    Page<Profile> findByDisplayNameContainingIgnoreCase(String displayName, Pageable pageable);
}


