package com.flightbooking.controller;

import com.flightbooking.model.Booking;
import com.flightbooking.model.Admin;
import com.flightbooking.model.Airport;
import com.flightbooking.model.Flight;
import com.flightbooking.repository.AdminRepository;
import com.flightbooking.service.BookingService;
import com.flightbooking.service.AirportService;
import com.flightbooking.service.FlightService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    private final BookingService bookingService;
    private final AdminRepository adminRepository;
    private final AirportService airportService;
    private final FlightService flightService;

    @Autowired
    public AdminController(BookingService bookingService, AdminRepository adminRepository,
                           AirportService airportService, FlightService flightService) {
        this.bookingService = bookingService;
        this.adminRepository = adminRepository;
        this.airportService = airportService;
        this.flightService = flightService;
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<Booking>> getAllBookings() {
        return ResponseEntity.ok(bookingService.getAllBookings());
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String username = credentials.get("username");
        String password = credentials.get("password");

        if (username == null || password == null) {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Vui lòng nhập đầy đủ tài khoản và mật khẩu.");
            return ResponseEntity.badRequest().body(response);
        }

        Optional<Admin> adminOpt = adminRepository.findByUsername(username);
        if (adminOpt.isPresent() && adminOpt.get().getPassword().equals(password)) {
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("username", username);
            return ResponseEntity.ok(response);
        } else {
            Map<String, String> response = new HashMap<>();
            response.put("error", "Tên đăng nhập hoặc mật khẩu không chính xác.");
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }

    // ==========================================
    // AIRPORT CRUD ENDPOINTS
    // ==========================================
    @GetMapping("/airports")
    public ResponseEntity<List<Airport>> getAllAirports() {
        return ResponseEntity.ok(airportService.getAllAirports());
    }

    @PostMapping("/airports")
    public ResponseEntity<?> createAirport(@RequestBody Airport airport) {
        try {
            Airport created = airportService.createAirport(airport);
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/airports/{id}")
    public ResponseEntity<?> updateAirport(@PathVariable("id") Integer id, @RequestBody Airport details) {
        try {
            Airport updated = airportService.updateAirport(id, details);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @DeleteMapping("/airports/{id}")
    public ResponseEntity<?> deleteAirport(@PathVariable("id") Integer id) {
        try {
            airportService.deleteAirport(id);
            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage() != null ? e.getMessage() : "Không thể xóa sân bay. Có thể sân bay đang được sử dụng trong một chuyến bay.");
            return ResponseEntity.badRequest().body(response);
        }
    }

    // ==========================================
    // FLIGHT CRUD ENDPOINTS
    // ==========================================
    @GetMapping("/flights")
    public ResponseEntity<List<Flight>> getAllFlights() {
        return ResponseEntity.ok(flightService.getAllFlights());
    }

    @PostMapping("/flights")
    public ResponseEntity<?> createFlight(@RequestBody FlightRequest request) {
        try {
            LocalDateTime depTime = LocalDateTime.parse(request.getDepartureTime());
            LocalDateTime arrTime = LocalDateTime.parse(request.getArrivalTime());
            Flight created = flightService.createFlight(
                    request.getFlightNumber(),
                    request.getAirline(),
                    request.getDepartureAirportId(),
                    request.getArrivalAirportId(),
                    depTime,
                    arrTime,
                    request.getPrice(),
                    request.getTotalSeats()
            );
            return ResponseEntity.status(HttpStatus.CREATED).body(created);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @PutMapping("/flights/{id}")
    public ResponseEntity<?> updateFlight(@PathVariable("id") Integer id, @RequestBody FlightRequest request) {
        try {
            LocalDateTime depTime = LocalDateTime.parse(request.getDepartureTime());
            LocalDateTime arrTime = LocalDateTime.parse(request.getArrivalTime());
            Flight updated = flightService.updateFlight(
                    id,
                    request.getFlightNumber(),
                    request.getAirline(),
                    request.getDepartureAirportId(),
                    request.getArrivalAirportId(),
                    depTime,
                    arrTime,
                    request.getPrice(),
                    request.getTotalSeats()
            );
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    @DeleteMapping("/flights/{id}")
    public ResponseEntity<?> deleteFlight(@PathVariable("id") Integer id) {
        try {
            flightService.deleteFlight(id);
            Map<String, Boolean> response = new HashMap<>();
            response.put("success", true);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage() != null ? e.getMessage() : "Không thể xóa chuyến bay.");
            return ResponseEntity.badRequest().body(response);
        }
    }

    // ==========================================
    // BOOKING STATUS UPDATE ENDPOINT
    // ==========================================
    @PutMapping("/bookings/{id}/status")
    public ResponseEntity<?> updateBookingStatus(@PathVariable("id") Integer id, @RequestBody Map<String, String> statusBody) {
        try {
            String status = statusBody.get("status");
            if (status == null) {
                throw new IllegalArgumentException("Trạng thái status không hợp lệ.");
            }
            Booking updated = bookingService.updateBookingStatus(id, status);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            Map<String, String> response = new HashMap<>();
            response.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(response);
        }
    }

    // DTO for Flight requests
    public static class FlightRequest {
        private String flightNumber;
        private String airline;
        private Integer departureAirportId;
        private Integer arrivalAirportId;
        private String departureTime;
        private String arrivalTime;
        private Double price;
        private Integer totalSeats;

        public FlightRequest() {}

        public String getFlightNumber() { return flightNumber; }
        public void setFlightNumber(String flightNumber) { this.flightNumber = flightNumber; }

        public String getAirline() { return airline; }
        public void setAirline(String airline) { this.airline = airline; }

        public Integer getDepartureAirportId() { return departureAirportId; }
        public void setDepartureAirportId(Integer departureAirportId) { this.departureAirportId = departureAirportId; }

        public Integer getArrivalAirportId() { return arrivalAirportId; }
        public void setArrivalAirportId(Integer arrivalAirportId) { this.arrivalAirportId = arrivalAirportId; }

        public String getDepartureTime() { return departureTime; }
        public void setDepartureTime(String departureTime) { this.departureTime = departureTime; }

        public String getArrivalTime() { return arrivalTime; }
        public void setArrivalTime(String arrivalTime) { this.arrivalTime = arrivalTime; }

        public Double getPrice() { return price; }
        public void setPrice(Double price) { this.price = price; }

        public Integer getTotalSeats() { return totalSeats; }
        public void setTotalSeats(Integer totalSeats) { this.totalSeats = totalSeats; }
    }
}
