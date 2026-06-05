package com.flightbooking.dto;

public class PassengerDto {

    private String passengerType; // ADULT or CHILD
    private String gender;        // MALE, FEMALE
    private String lastName;
    private String firstName;
    private String dob;           // YYYY-MM-DD

    private String nationality;

    // Adult fields
    private String passportNumber;
    private String passportExpiry;

    // Child fields (guardian info)
    private String guardianName;
    private String guardianDocNumber;
    private String guardianDocExpiry;

    public PassengerDto() {}

    // Getters & Setters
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
