package com.patil.gbg.service;

public interface OtpService {

    void sendRegistrationOtp(String email);

    boolean verifyRegistrationOtp(String email, String otp);
}
