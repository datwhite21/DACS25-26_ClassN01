package com.flightbooking.service;

import com.flightbooking.model.Coupon;
import com.flightbooking.model.User;
import com.flightbooking.model.UserCoupon;
import com.flightbooking.repository.CouponRepository;
import com.flightbooking.repository.UserCouponRepository;
import com.flightbooking.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;
import java.util.Optional;

@Service
public class CouponService {

    private final CouponRepository couponRepository;
    private final UserCouponRepository userCouponRepository;
    private final UserRepository userRepository;

    @Autowired
    public CouponService(CouponRepository couponRepository,
                         UserCouponRepository userCouponRepository,
                         UserRepository userRepository) {
        this.couponRepository = couponRepository;
        this.userCouponRepository = userCouponRepository;
        this.userRepository = userRepository;
    }

    public List<Coupon> getActiveCoupons() {
        LocalDate today = LocalDate.now();
        return couponRepository.findByIsActiveTrueAndQuantityGreaterThan(0).stream()
                .filter(c -> c.getExpiryDate() == null || !c.getExpiryDate().isBefore(today))
                .collect(Collectors.toList());
    }

    @Transactional
    public UserCoupon claimCoupon(Integer userId, Integer couponId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng có ID: " + userId));

        Coupon coupon = couponRepository.findById(couponId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy mã giảm giá có ID: " + couponId));

        if (!coupon.getIsActive()) {
            throw new IllegalStateException("Mã giảm giá này hiện đã ngừng kích hoạt.");
        }

        if (coupon.getExpiryDate() != null && coupon.getExpiryDate().isBefore(LocalDate.now())) {
            throw new IllegalStateException("Mã giảm giá này đã hết hạn sử dụng.");
        }

        if (coupon.getQuantity() <= 0) {
            throw new IllegalStateException("Mã giảm giá này đã hết lượt sử dụng.");
        }

        Optional<UserCoupon> existing = userCouponRepository.findByUserIdAndCouponId(userId, couponId);
        if (existing.isPresent()) {
            throw new IllegalStateException("Bạn đã nhận mã giảm giá này rồi.");
        }

        // Decrement quantity
        coupon.setQuantity(coupon.getQuantity() - 1);
        couponRepository.save(coupon);

        // Save claim record
        UserCoupon userCoupon = new UserCoupon(user, coupon);
        return userCouponRepository.save(userCoupon);
    }

    public List<UserCoupon> getMyCoupons(Integer userId) {
        return userCouponRepository.findByUserId(userId);
    }

    public List<UserCoupon> getMyCouponsByEmail(String email) {
        return userCouponRepository.findByUserEmailOrderByClaimedAtDesc(email);
    }

    // Admin Panel Actions
    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    @Transactional
    public Coupon createCoupon(Coupon coupon) {
        if (couponRepository.findByCode(coupon.getCode()).isPresent()) {
            throw new IllegalArgumentException("Mã giảm giá '" + coupon.getCode() + "' đã tồn tại trên hệ thống.");
        }
        return couponRepository.save(coupon);
    }

    @Transactional
    public Coupon updateCoupon(Integer id, Coupon updated) {
        Coupon existing = couponRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy mã giảm giá có ID: " + id));

        // If code changed, check for duplicates
        if (!existing.getCode().equalsIgnoreCase(updated.getCode())) {
            if (couponRepository.findByCode(updated.getCode()).isPresent()) {
                throw new IllegalArgumentException("Mã giảm giá '" + updated.getCode() + "' đã tồn tại.");
            }
        }

        existing.setCode(updated.getCode());
        existing.setDescription(updated.getDescription());
        existing.setDiscountPercent(updated.getDiscountPercent());
        existing.setCategory(updated.getCategory());
        existing.setQuantity(updated.getQuantity());
        existing.setIsActive(updated.getIsActive());
        existing.setExpiryDate(updated.getExpiryDate());

        return couponRepository.save(existing);
    }

    @Transactional
    public void deleteCoupon(Integer id) {
        if (!couponRepository.existsById(id)) {
            throw new IllegalArgumentException("Không tìm thấy mã giảm giá có ID: " + id);
        }
        couponRepository.deleteById(id);
    }
}
