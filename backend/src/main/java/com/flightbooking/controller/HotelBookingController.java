package com.flightbooking.controller;

import com.flightbooking.model.Hotel;
import com.flightbooking.model.HotelBooking;
import com.flightbooking.model.User;
import com.flightbooking.model.UserCoupon;
import com.flightbooking.repository.HotelRepository;
import com.flightbooking.repository.HotelBookingRepository;
import com.flightbooking.repository.UserRepository;
import com.flightbooking.repository.UserCouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@RestController
@RequestMapping("/api/hotel-bookings")
@CrossOrigin(origins = "http://localhost:3000")
public class HotelBookingController {

    private final HotelBookingRepository hotelBookingRepository;
    private final HotelRepository hotelRepository;
    private final UserRepository userRepository;
    private final UserCouponRepository userCouponRepository;

    @Autowired
    public HotelBookingController(HotelBookingRepository hotelBookingRepository, HotelRepository hotelRepository,
                                  UserRepository userRepository, UserCouponRepository userCouponRepository) {
        this.hotelBookingRepository = hotelBookingRepository;
        this.hotelRepository = hotelRepository;
        this.userRepository = userRepository;
        this.userCouponRepository = userCouponRepository;
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody HotelBookingRequest request) {
        try {
            Hotel hotel = hotelRepository.findById(request.getHotelId())
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy khách sạn có ID: " + request.getHotelId()));

            String bookingCode = generateUniqueBookingCode();

            Double totalPrice = request.getTotalPrice();

            // Apply coupon code if present
            String couponCode = request.getCouponCode();
            if (couponCode != null && !couponCode.trim().isEmpty()) {
                User user = userRepository.findByEmail(request.getCustomerEmail())
                        .orElseThrow(() -> new IllegalArgumentException("Vui lòng đăng nhập bằng tài khoản để sử dụng mã giảm giá."));

                UserCoupon userCoupon = userCouponRepository.findByUserIdAndCouponCodeAndIsUsedFalse(user.getId(), couponCode)
                        .orElseThrow(() -> new IllegalArgumentException("Mã giảm giá không hợp lệ, chưa nhận hoặc đã được sử dụng trước đó."));

                if (!userCoupon.getCoupon().getIsActive()) {
                    throw new IllegalStateException("Mã giảm giá này hiện đã ngừng kích hoạt.");
                }

                if (!"ALL".equalsIgnoreCase(userCoupon.getCoupon().getCategory()) && 
                    !"HOTEL".equalsIgnoreCase(userCoupon.getCoupon().getCategory())) {
                    throw new IllegalStateException("Mã giảm giá này không áp dụng cho đặt phòng khách sạn.");
                }

                // Apply discount percentage
                double discount = totalPrice * (userCoupon.getCoupon().getDiscountPercent() / 100.0);
                totalPrice = totalPrice - discount;

                // Mark user coupon as used
                userCoupon.setIsUsed(true);
                userCoupon.setUsedAt(LocalDateTime.now());
                userCouponRepository.save(userCoupon);
            }

            HotelBooking booking = new HotelBooking();
            booking.setBookingCode(bookingCode);
            booking.setHotel(hotel);
            booking.setCustomerName(request.getCustomerName());
            booking.setCustomerEmail(request.getCustomerEmail());
            booking.setCustomerPhone(request.getCustomerPhone());
            booking.setCheckInDate(request.getCheckInDate());
            booking.setCheckOutDate(request.getCheckOutDate());
            booking.setGuestsCount(request.getGuestsCount());
            booking.setRoomsCount(request.getRoomsCount());
            booking.setRoomType(request.getRoomType());
            booking.setTotalPrice(totalPrice);
            booking.setStatus("PENDING");

            HotelBooking saved = hotelBookingRepository.save(booking);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Đã xảy ra lỗi: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<?> payBooking(@PathVariable("id") Integer id) {
        try {
            HotelBooking booking = hotelBookingRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn đặt phòng có ID: " + id));

            booking.setStatus("PAID");
            HotelBooking saved = hotelBookingRepository.save(booking);
            return ResponseEntity.ok(saved);
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Lỗi thanh toán: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/admin")
    public ResponseEntity<List<HotelBooking>> getAllBookings() {
        return ResponseEntity.ok(hotelBookingRepository.findAllByOrderByCreatedAtDesc());
    }

    @GetMapping("/user")
    public ResponseEntity<List<HotelBooking>> getBookingsByUserEmail(@RequestParam("email") String email) {
        return ResponseEntity.ok(hotelBookingRepository.findByCustomerEmailOrderByCreatedAtDesc(email));
    }

    private String generateUniqueBookingCode() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
        Random random = new Random();
        String code;
        do {
            StringBuilder sb = new StringBuilder(6);
            for (int i = 0; i < 6; i++) {
                sb.append(chars.charAt(random.nextInt(chars.length())));
            }
            code = sb.toString();
        } while (hotelBookingRepository.findByBookingCode(code).isPresent());
        return code;
    }

    public static class HotelBookingRequest {
        private Integer hotelId;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
        private String checkInDate;
        private String checkOutDate;
        private Integer guestsCount;
        private Integer roomsCount;
        private String roomType;
        private Double totalPrice;
        private String couponCode;

        public HotelBookingRequest() {}

        public String getCouponCode() { return couponCode; }
        public void setCouponCode(String couponCode) { this.couponCode = couponCode; }

        public Integer getHotelId() { return hotelId; }
        public void setHotelId(Integer hotelId) { this.hotelId = hotelId; }

        public String getCustomerName() { return customerName; }
        public void setCustomerName(String customerName) { this.customerName = customerName; }

        public String getCustomerEmail() { return customerEmail; }
        public void setCustomerEmail(String customerEmail) { this.customerEmail = customerEmail; }

        public String getCustomerPhone() { return customerPhone; }
        public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

        public String getCheckInDate() { return checkInDate; }
        public void setCheckInDate(String checkInDate) { this.checkInDate = checkInDate; }

        public String getCheckOutDate() { return checkOutDate; }
        public void setCheckOutDate(String checkOutDate) { this.checkOutDate = checkOutDate; }

        public Integer getGuestsCount() { return guestsCount; }
        public void setGuestsCount(Integer guestsCount) { this.guestsCount = guestsCount; }

        public Integer getRoomsCount() { return roomsCount; }
        public void setRoomsCount(Integer roomsCount) { this.roomsCount = roomsCount; }

        public String getRoomType() { return roomType; }
        public void setRoomType(String roomType) { this.roomType = roomType; }

        public Double getTotalPrice() { return totalPrice; }
        public void setTotalPrice(Double totalPrice) { this.totalPrice = totalPrice; }
    }
}
