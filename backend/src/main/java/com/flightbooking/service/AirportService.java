package com.flightbooking.service;

import com.flightbooking.model.Airport;
import com.flightbooking.repository.AirportRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AirportService {

    private final AirportRepository airportRepository;

    @Autowired
    public AirportService(AirportRepository airportRepository) {
        this.airportRepository = airportRepository;
    }

    public List<Airport> getAllAirports() {
        return airportRepository.findAll();
    }

    @Transactional
    public Airport createAirport(Airport airport) {
        if (airportRepository.findByCode(airport.getCode().toUpperCase()).isPresent()) {
            throw new IllegalArgumentException("Mã sân bay đã tồn tại: " + airport.getCode());
        }
        airport.setCode(airport.getCode().toUpperCase());
        return airportRepository.save(airport);
    }

    @Transactional
    public Airport updateAirport(Integer id, Airport details) {
        Airport airport = airportRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sân bay có ID: " + id));

        String newCode = details.getCode().toUpperCase();
        java.util.Optional<Airport> existingOpt = airportRepository.findByCode(newCode);
        if (existingOpt.isPresent() && !existingOpt.get().getId().equals(id)) {
            throw new IllegalArgumentException("Mã sân bay đã tồn tại: " + newCode);
        }

        airport.setCode(newCode);
        airport.setName(details.getName());
        airport.setCity(details.getCity());
        return airportRepository.save(airport);
    }

    @Transactional
    public void deleteAirport(Integer id) {
        if (!airportRepository.existsById(id)) {
            throw new IllegalArgumentException("Không tìm thấy sân bay có ID: " + id);
        }
        airportRepository.deleteById(id);
    }
}
