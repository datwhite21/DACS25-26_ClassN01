package com.flightbooking.controller;

import com.flightbooking.dto.PassengerDto;
import com.flightbooking.model.Booking;
import com.flightbooking.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:3000")
public class BookingController {

    private final BookingService bookingService;

    @Autowired
    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @PostMapping
    public ResponseEntity<?> createBooking(@RequestBody BookingRequest request) {
        try {
            if (request.getPassengers() == null || request.getPassengers() < 1) {
                request.setPassengers(1);
            }
            Booking booking = bookingService.createBooking(
                    request.getFlightId(),
                    request.getCustomerName(),
                    request.getCustomerEmail(),
                    request.getCustomerPhone(),
                    request.getAdultsCount(),
                    request.getChildrenCount(),
                    request.getSeatNumber(),
                    request.getTicketType(),
                    request.getTotalPrice(),
                    request.getPassengersInfo(),
                    request.getBaggageInfo(),
                    request.getCouponCode()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(booking);
        } catch (IllegalArgumentException | IllegalStateException e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Đã xảy ra lỗi không xác định: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/{id}/pay")
    public ResponseEntity<?> payBooking(@PathVariable("id") Integer id) {
        try {
            Booking booking = bookingService.payBooking(id);
            return ResponseEntity.ok(booking);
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

    @GetMapping("/taken-seats")
    public ResponseEntity<List<String>> getTakenSeats(@RequestParam("flightId") Integer flightId) {
        try {
            List<String> takenSeats = bookingService.getTakenSeatsByFlightId(flightId);
            return ResponseEntity.ok(takenSeats);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/user")
    public ResponseEntity<List<Booking>> getBookingsByUserEmail(@RequestParam("email") String email) {
        return ResponseEntity.ok(bookingService.getBookingsByUserEmail(email));
    }

    // Helper class for handling the JSON request body
    public static class BookingRequest {
        private Integer flightId;
        private String customerName;
        private String customerEmail;
        private String customerPhone;
        private Integer passengers;
        private Integer adultsCount;
        private Integer childrenCount;
        private String seatNumber;
        private String ticketType;
        private Double totalPrice;
        private List<PassengerDto> passengersInfo;
        private String baggageInfo;
        private String couponCode;

        public BookingRequest() {}

        public String getCouponCode() { return couponCode; }
        public void setCouponCode(String couponCode) { this.couponCode = couponCode; }

        public Integer getFlightId() {
            return flightId;
        }

        public void setFlightId(Integer flightId) {
            this.flightId = flightId;
        }

        public String getCustomerName() {
            return customerName;
        }

        public void setCustomerName(String customerName) {
            this.customerName = customerName;
        }

        public String getCustomerEmail() {
            return customerEmail;
        }

        public void setCustomerEmail(String customerEmail) {
            this.customerEmail = customerEmail;
        }

        public String getCustomerPhone() {
            return customerPhone;
        }

        public void setCustomerPhone(String customerPhone) {
            this.customerPhone = customerPhone;
        }

        public Integer getPassengers() {
            return passengers;
        }

        public void setPassengers(Integer passengers) {
            this.passengers = passengers;
        }

        public Integer getAdultsCount() {
            return adultsCount;
        }

        public void setAdultsCount(Integer adultsCount) {
            this.adultsCount = adultsCount;
        }

        public Integer getChildrenCount() {
            return childrenCount;
        }

        public void setChildrenCount(Integer childrenCount) {
            this.childrenCount = childrenCount;
        }

        public String getSeatNumber() {
            return seatNumber;
        }

        public void setSeatNumber(String seatNumber) {
            this.seatNumber = seatNumber;
        }

        public String getTicketType() {
            return ticketType;
        }

        public void setTicketType(String ticketType) {
            this.ticketType = ticketType;
        }

        public Double getTotalPrice() { return totalPrice; }
        public void setTotalPrice(Double totalPrice) { this.totalPrice = totalPrice; }

        public List<PassengerDto> getPassengersInfo() { return passengersInfo; }
        public void setPassengersInfo(List<PassengerDto> passengersInfo) { this.passengersInfo = passengersInfo; }

        public String getBaggageInfo() { return baggageInfo; }
        public void setBaggageInfo(String baggageInfo) { this.baggageInfo = baggageInfo; }
    }
}
