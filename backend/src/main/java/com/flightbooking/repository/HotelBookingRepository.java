package com.flightbooking.repository;

import com.flightbooking.model.HotelBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HotelBookingRepository extends JpaRepository<HotelBooking, Integer> {
    Optional<HotelBooking> findByBookingCode(String bookingCode);
    List<HotelBooking> findAllByOrderByCreatedAtDesc();
    List<HotelBooking> findByCustomerEmailOrderByCreatedAtDesc(String customerEmail);
}
