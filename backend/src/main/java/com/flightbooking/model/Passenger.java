package com.flightbooking.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "passengers")
public class Passenger {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "booking_id", nullable = false)
    @JsonIgnore
    private Booking booking;

    // ADULT or CHILD
    @Column(name = "passenger_type", nullable = false, length = 10)
    private String passengerType;

    @Column(length = 10)
    private String gender; // MALE, FEMALE

    @Column(name = "last_name", length = 100)
    private String lastName;

    @Column(name = "first_name", length = 100)
    private String firstName;

    @Column(length = 20)
    private String dob; // Date of birth: YYYY-MM-DD

    @Column(length = 10)
    private String nationality; // VN, US, etc.

    // ---- Adult fields (passport) ----
    @Column(name = "passport_number", length = 50)
    private String passportNumber;

    @Column(name = "passport_expiry", length = 20)
    private String passportExpiry; // YYYY-MM-DD

    // ---- Child fields (guardian ID) ----
    @Column(name = "guardian_name", length = 100)
    private String guardianName;

    @Column(name = "guardian_doc_number", length = 50)
    private String guardianDocNumber;

    @Column(name = "guardian_doc_expiry", length = 20)
    private String guardianDocExpiry; // YYYY-MM-DD

    public Passenger() {}

    // Getters & Setters
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }

    public String getPassengerType() { return passengerType; }
    public void setPassengerType(String passengerType) { this.passengerType = passengerType; }

    public String getGender() { return gender; }
    public void setGender(String gender) { this.gender = gender; }

    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }

    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }

    public String getDob() { return dob; }
    public void setDob(String dob) { this.dob = dob; }

    public String getNationality() { return nationality; }
    public void setNationality(String nationality) { this.nationality = nationality; }

    public String getPassportNumber() { return passportNumber; }
    public void setPassportNumber(String passportNumber) { this.passportNumber = passportNumber; }

    public String getPassportExpiry() { return passportExpiry; }
    public void setPassportExpiry(String passportExpiry) { this.passportExpiry = passportExpiry; }

    public String getGuardianName() { return guardianName; }
    public void setGuardianName(String guardianName) { this.guardianName = guardianName; }

    public String getGuardianDocNumber() { return guardianDocNumber; }
    public void setGuardianDocNumber(String guardianDocNumber) { this.guardianDocNumber = guardianDocNumber; }

    public String getGuardianDocExpiry() { return guardianDocExpiry; }
    public void setGuardianDocExpiry(String guardianDocExpiry) { this.guardianDocExpiry = guardianDocExpiry; }
}
