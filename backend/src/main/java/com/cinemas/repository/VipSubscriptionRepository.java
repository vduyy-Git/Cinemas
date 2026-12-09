package com.cinemas.repository;

import com.cinemas.model.VipSubscription;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface VipSubscriptionRepository extends JpaRepository<VipSubscription, Long> {
    List<VipSubscription> findByUserIdOrderByCreatedAtDesc(UUID userId);
}