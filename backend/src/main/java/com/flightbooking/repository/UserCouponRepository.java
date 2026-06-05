package com.flightbooking.repository;

import com.flightbooking.model.UserCoupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserCouponRepository extends JpaRepository<UserCoupon, Integer> {
    List<UserCoupon> findByUserId(Integer userId);
    Optional<UserCoupon> findByUserIdAndCouponId(Integer userId, Integer couponId);
    Optional<UserCoupon> findByUserIdAndCouponCodeAndIsUsedFalse(Integer userId, String code);
    List<UserCoupon> findByUserEmailOrderByClaimedAtDesc(String email);
}
