package com.flightbooking.controller;

import com.flightbooking.model.Coupon;
import com.flightbooking.model.UserCoupon;
import com.flightbooking.service.CouponService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
@CrossOrigin(origins = "http://localhost:3000")
public class CouponController {

    private final CouponService couponService;

    @Autowired
    public CouponController(CouponService couponService) {
        this.couponService = couponService;
    }

    /**
     * GET /api/coupons/active — Lấy danh sách coupon hoạt động và còn số lượng
     */
    @GetMapping("/active")
    public ResponseEntity<List<Coupon>> getActiveCoupons() {
        return ResponseEntity.ok(couponService.getActiveCoupons());
    }

    /**
     * GET /api/coupons/my-coupons — Lấy danh sách coupon đã nhận của User
     */
    @GetMapping("/my-coupons")
    public ResponseEntity<?> getMyCoupons(@RequestParam(value = "userId", required = false) Integer userId,
                                          @RequestParam(value = "email", required = false) String email) {
        if (userId != null) {
            return ResponseEntity.ok(couponService.getMyCoupons(userId));
        } else if (email != null) {
            return ResponseEntity.ok(couponService.getMyCouponsByEmail(email));
        }
        Map<String, String> err = new HashMap<>();
        err.put("error", "Thiếu tham số định danh người dùng (userId hoặc email).");
        return ResponseEntity.badRequest().body(err);
    }

    /**
     * POST /api/coupons/claim — Người dùng nhận mã giảm giá
     * Body: { userId: 1, couponId: 2 }
     */
    @PostMapping("/claim")
    public ResponseEntity<?> claimCoupon(@RequestBody Map<String, Integer> body) {
        try {
            Integer userId = body.get("userId");
            Integer couponId = body.get("couponId");

            if (userId == null || couponId == null) {
                Map<String, String> err = new HashMap<>();
                err.put("error", "Thiếu thông tin người dùng hoặc mã giảm giá.");
                return ResponseEntity.badRequest().body(err);
            }

            UserCoupon userCoupon = couponService.claimCoupon(userId, couponId);
            return ResponseEntity.status(HttpStatus.CREATED).body(userCoupon);
        } catch (IllegalArgumentException | IllegalStateException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        } catch (Exception e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", "Đã xảy ra lỗi hệ thống: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(err);
        }
    }

    // ==========================================
    // ADMIN ENDPOINTS
    // ==========================================

    @GetMapping("/admin")
    public ResponseEntity<List<Coupon>> getAllCoupons() {
        return ResponseEntity.ok(couponService.getAllCoupons());
    }

    @PostMapping("/admin")
    public ResponseEntity<?> createCoupon(@RequestBody Coupon coupon) {
        try {
            Coupon created = couponService.createCoupon(coupon);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @PutMapping("/admin/{id}")
    public ResponseEntity<?> updateCoupon(@PathVariable("id") Integer id, @RequestBody Coupon coupon) {
        try {
            Coupon updated = couponService.updateCoupon(id, coupon);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }

    @DeleteMapping("/admin/{id}")
    public ResponseEntity<?> deleteCoupon(@PathVariable("id") Integer id) {
        try {
            couponService.deleteCoupon(id);
            Map<String, String> res = new HashMap<>();
            res.put("message", "Đã xóa mã giảm giá thành công.");
            return ResponseEntity.ok(res);
        } catch (IllegalArgumentException e) {
            Map<String, String> err = new HashMap<>();
            err.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(err);
        }
    }
}
