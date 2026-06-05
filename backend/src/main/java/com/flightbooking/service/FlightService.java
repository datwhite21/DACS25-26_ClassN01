package com.flightbooking.service;

import com.flightbooking.model.Airport;
import com.flightbooking.model.Booking;
import com.flightbooking.model.Flight;
import com.flightbooking.repository.AirportRepository;
import com.flightbooking.repository.BookingRepository;
import com.flightbooking.repository.FlightRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
public class FlightService {

    private final FlightRepository flightRepository;
    private final AirportRepository airportRepository;
    private final BookingRepository bookingRepository;

    @Autowired
    public FlightService(FlightRepository flightRepository, AirportRepository airportRepository, BookingRepository bookingRepository) {
        this.flightRepository = flightRepository;
        this.airportRepository = airportRepository;
        this.bookingRepository = bookingRepository;
    }

    public List<Flight> searchFlights(String from, String to, String dateStr, Integer passengers) {
        LocalDate date = LocalDate.parse(dateStr);
        LocalDateTime startTime = date.atStartOfDay();
        LocalDateTime endTime = date.atTime(LocalTime.MAX); // 23:59:59.999999999
        return flightRepository.searchFlights(from, to, startTime, endTime, passengers);
    }

    public Optional<Flight> getFlightById(Integer id) {
        return flightRepository.findById(id);
    }

    public List<Flight> getAllFlights() {
        return flightRepository.findAll();
    }

    @Transactional
    public Flight createFlight(String flightNumber, String airline, Integer departureAirportId, Integer arrivalAirportId,
                               LocalDateTime departureTime, LocalDateTime arrivalTime, Double price, Integer totalSeats) {
        Airport departure = airportRepository.findById(departureAirportId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sân bay đi có ID: " + departureAirportId));
        Airport arrival = airportRepository.findById(arrivalAirportId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sân bay đến có ID: " + arrivalAirportId));

        if (departureAirportId.equals(arrivalAirportId)) {
            throw new IllegalArgumentException("Sân bay đi và sân bay đến không được trùng nhau.");
        }
        if (departureTime.isAfter(arrivalTime)) {
            throw new IllegalArgumentException("Thời gian khởi hành phải trước thời gian hạ cánh.");
        }

        Flight flight = new Flight();
        flight.setFlightNumber(flightNumber);
        flight.setAirline(airline);
        flight.setDepartureAirport(departure);
        flight.setArrivalAirport(arrival);
        flight.setDepartureTime(departureTime);
        flight.setArrivalTime(arrivalTime);
        flight.setPrice(price);
        flight.setTotalSeats(totalSeats);
        flight.setAvailableSeats(totalSeats);
        return flightRepository.save(flight);
    }

    @Transactional
    public Flight updateFlight(Integer id, String flightNumber, String airline, Integer departureAirportId, Integer arrivalAirportId,
                               LocalDateTime departureTime, LocalDateTime arrivalTime, Double price, Integer totalSeats) {
        Flight flight = flightRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy chuyến bay có ID: " + id));
        Airport departure = airportRepository.findById(departureAirportId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sân bay đi có ID: " + departureAirportId));
        Airport arrival = airportRepository.findById(arrivalAirportId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sân bay đến có ID: " + arrivalAirportId));

        if (departureAirportId.equals(arrivalAirportId)) {
            throw new IllegalArgumentException("Sân bay đi và sân bay đến không được trùng nhau.");
        }
        if (departureTime.isAfter(arrivalTime)) {
            throw new IllegalArgumentException("Thời gian khởi hành phải trước thời gian hạ cánh.");
        }

        int bookedSeats = flight.getTotalSeats() - flight.getAvailableSeats();
        if (totalSeats < bookedSeats) {
            throw new IllegalArgumentException("Không thể giảm số ghế tổng xuống ít hơn số ghế đã đặt: " + bookedSeats);
        }

        flight.setFlightNumber(flightNumber);
        flight.setAirline(airline);
        flight.setDepartureAirport(departure);
        flight.setArrivalAirport(arrival);
        flight.setDepartureTime(departureTime);
        flight.setArrivalTime(arrivalTime);
        flight.setPrice(price);
        flight.setAvailableSeats(totalSeats - bookedSeats);
        flight.setTotalSeats(totalSeats);

        return flightRepository.save(flight);
    }

    @Transactional
    public void deleteFlight(Integer id) {
        Flight flight = flightRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy chuyến bay có ID: " + id));
        List<Booking> bookings = bookingRepository.findByFlightId(id);
        if (!bookings.isEmpty()) {
            throw new IllegalStateException("Không thể xóa chuyến bay này vì đã có hành khách đặt chỗ.");
        }
        flightRepository.delete(flight);
    }
}
