package com.flightbooking.service;

import com.flightbooking.dto.PassengerDto;
import com.flightbooking.model.Booking;
import com.flightbooking.model.Flight;
import com.flightbooking.model.Passenger;
import com.flightbooking.model.User;
import com.flightbooking.model.UserCoupon;
import com.flightbooking.repository.BookingRepository;
import com.flightbooking.repository.FlightRepository;
import com.flightbooking.repository.PassengerRepository;
import com.flightbooking.repository.UserRepository;
import com.flightbooking.repository.UserCouponRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final FlightRepository flightRepository;
    private final PassengerRepository passengerRepository;
    private final UserRepository userRepository;
    private final UserCouponRepository userCouponRepository;

    @Autowired
    public BookingService(BookingRepository bookingRepository, FlightRepository flightRepository, 
                          PassengerRepository passengerRepository, UserRepository userRepository,
                          UserCouponRepository userCouponRepository) {
        this.bookingRepository = bookingRepository;
        this.flightRepository = flightRepository;
        this.passengerRepository = passengerRepository;
        this.userRepository = userRepository;
        this.userCouponRepository = userCouponRepository;
    }

    @Transactional
    public Booking createBooking(Integer flightId, String customerName, String customerEmail, String customerPhone,
                                 Integer adultsCount, Integer childrenCount, String seatNumber,
                                 String ticketType, Double totalPrice,
                                 List<PassengerDto> passengersInfo, String baggageInfo, String couponCode) {
        int adults = adultsCount != null ? adultsCount : 1;
        int children = childrenCount != null ? childrenCount : 0;
        int passengers = adults + children;

        // 1. Check flight availability
        Flight flight = flightRepository.findById(flightId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy chuyến bay có ID: " + flightId));

        if (flight.getAvailableSeats() < passengers) {
            throw new IllegalStateException("Không đủ ghế trống trên chuyến bay này. Ghế trống hiện tại: " 
                    + flight.getAvailableSeats());
        }

        // 2. Decrement available seats and save
        flight.setAvailableSeats(flight.getAvailableSeats() - passengers);
        flightRepository.save(flight);

        // 3. Generate unique booking code
        String bookingCode = generateUniqueBookingCode();

        // 4. Create and save booking
        Booking booking = new Booking();
        booking.setBookingCode(bookingCode);
        booking.setFlight(flight);
        booking.setCustomerName(customerName);
        booking.setCustomerEmail(customerEmail);
        booking.setCustomerPhone(customerPhone);
        booking.setSeatNumber(seatNumber);
        booking.setTicketType(ticketType);
        booking.setAdultsCount(adults);
        booking.setChildrenCount(children);
        
        if (totalPrice == null) {
            Double basePrice = flight.getPrice();
            totalPrice = (basePrice * adults) + (basePrice * 0.75 * children);
        }

        // 5. Apply coupon code if present
        if (couponCode != null && !couponCode.trim().isEmpty()) {
            User user = userRepository.findByEmail(customerEmail)
                    .orElseThrow(() -> new IllegalArgumentException("Vui lòng đăng nhập bằng tài khoản để sử dụng mã giảm giá."));

            Optional<UserCoupon> optUserCoupon = userCouponRepository.findByUserIdAndCouponCodeAndIsUsedFalse(user.getId(), couponCode);
            UserCoupon userCoupon = null;

            if (optUserCoupon.isPresent()) {
                userCoupon = optUserCoupon.get();
            } else {
                // Check if it was used in the last 10 seconds (to support roundtrip parallel requests)
                List<UserCoupon> userCoupons = userCouponRepository.findByUserId(user.getId());
                for (UserCoupon uc : userCoupons) {
                    if (uc.getCoupon().getCode().equalsIgnoreCase(couponCode) && uc.getIsUsed() && uc.getUsedAt() != null) {
                        if (uc.getUsedAt().isAfter(LocalDateTime.now().minusSeconds(10))) {
                            userCoupon = uc;
                            break;
                        }
                    }
                }
            }

            if (userCoupon == null) {
                throw new IllegalArgumentException("Mã giảm giá không hợp lệ, chưa nhận hoặc đã được sử dụng trước đó.");
            }

            if (!userCoupon.getCoupon().getIsActive()) {
                throw new IllegalStateException("Mã giảm giá này hiện đã ngừng kích hoạt.");
            }

            if (!"ALL".equalsIgnoreCase(userCoupon.getCoupon().getCategory()) && 
                !"FLIGHT".equalsIgnoreCase(userCoupon.getCoupon().getCategory())) {
                throw new IllegalStateException("Mã giảm giá này không áp dụng cho đặt vé máy bay.");
            }

            // Apply discount percentage
            double discount = totalPrice * (userCoupon.getCoupon().getDiscountPercent() / 100.0);
            totalPrice = totalPrice - discount;

            // Mark user coupon as used (if not already marked by a parallel thread)
            if (!userCoupon.getIsUsed()) {
                userCoupon.setIsUsed(true);
                userCoupon.setUsedAt(LocalDateTime.now());
                userCouponRepository.save(userCoupon);
            }
        }

        booking.setTotalPrice(totalPrice);
        booking.setStatus("PENDING");
        booking.setBaggageInfo(baggageInfo);

        Booking savedBooking = bookingRepository.save(booking);


        // Save each passenger to the passengers table
        if (passengersInfo != null && !passengersInfo.isEmpty()) {
            List<Passenger> passengerList = new ArrayList<>();
            for (PassengerDto dto : passengersInfo) {
                Passenger p = new Passenger();
                p.setBooking(savedBooking);
                p.setPassengerType(dto.getPassengerType());
                p.setGender(dto.getGender());
                p.setLastName(dto.getLastName());
                p.setFirstName(dto.getFirstName());
                p.setDob(dto.getDob());
                p.setNationality(dto.getNationality());
                // Adult passport info
                p.setPassportNumber(dto.getPassportNumber());
                p.setPassportExpiry(dto.getPassportExpiry());
                // Child guardian info
                p.setGuardianName(dto.getGuardianName());
                p.setGuardianDocNumber(dto.getGuardianDocNumber());
                p.setGuardianDocExpiry(dto.getGuardianDocExpiry());
                passengerList.add(p);
            }
            passengerRepository.saveAll(passengerList);
        }

        return savedBooking;
    }

    @Transactional
    public Booking payBooking(Integer id) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn đặt vé có ID: " + id));

        if ("PAID".equals(booking.getStatus())) {
            return booking; // Already paid
        }

        booking.setStatus("PAID");
        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking updateBookingStatus(Integer id, String status) {
        Booking booking = bookingRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn đặt vé có ID: " + id));

        String oldStatus = booking.getStatus();
        if (oldStatus.equals(status)) {
            return booking;
        }

        int passengersCount = booking.getAdultsCount() + booking.getChildrenCount();
        Flight flight = booking.getFlight();

        if ("CANCELLED".equals(status) && !"CANCELLED".equals(oldStatus)) {
            flight.setAvailableSeats(flight.getAvailableSeats() + passengersCount);
            flightRepository.save(flight);
        } else if (!"CANCELLED".equals(status) && "CANCELLED".equals(oldStatus)) {
            if (flight.getAvailableSeats() < passengersCount) {
                throw new IllegalStateException("Không đủ ghế trống trên chuyến bay để khôi phục vé. Ghế trống hiện tại: " 
                        + flight.getAvailableSeats());
            }
            flight.setAvailableSeats(flight.getAvailableSeats() - passengersCount);
            flightRepository.save(flight);
        }

        booking.setStatus(status);
        return bookingRepository.save(booking);
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAllByOrderByCreatedAtDesc();
    }
    
    public List<Booking> getBookingsByUserEmail(String email) {
        return bookingRepository.findByCustomerEmailOrderByCreatedAtDesc(email);
    }

    public List<String> getTakenSeatsByFlightId(Integer flightId) {
        List<Booking> bookings = bookingRepository.findByFlightId(flightId);
        List<String> takenSeats = new java.util.ArrayList<>();
        for (Booking booking : bookings) {
            String seatStr = booking.getSeatNumber();
            if (seatStr != null && !seatStr.trim().isEmpty() && !seatStr.equalsIgnoreCase("Không chọn")) {
                String[] seats = seatStr.split(",");
                for (String seat : seats) {
                    String trimmed = seat.trim();
                    if (!trimmed.isEmpty()) {
                        takenSeats.add(trimmed);
                    }
                }
            }
        }
        return takenSeats;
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
        } while (bookingRepository.findByBookingCode(code).isPresent());
        return code;
    }
}
