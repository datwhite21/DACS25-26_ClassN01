package com.flightbooking.repository;

import com.flightbooking.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Integer> {
    List<Booking> findAllByOrderByCreatedAtDesc();
    Optional<Booking> findByBookingCode(String bookingCode);
    List<Booking> findByFlightId(Integer flightId);
    List<Booking> findByCustomerEmailOrderByCreatedAtDesc(String customerEmail);
}
