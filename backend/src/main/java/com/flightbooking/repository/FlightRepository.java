package com.flightbooking.repository;

import com.flightbooking.model.Flight;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface FlightRepository extends JpaRepository<Flight, Integer> {

    @Query("SELECT f FROM Flight f WHERE f.departureAirport.code = :from " +
           "AND f.arrivalAirport.code = :to " +
           "AND f.departureTime >= :startTime AND f.departureTime <= :endTime " +
           "AND f.availableSeats >= :passengers")
    List<Flight> searchFlights(
            @Param("from") String from,
            @Param("to") String to,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime,
            @Param("passengers") Integer passengers
    );
}
