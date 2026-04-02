package com.patil.gbg.email.service;

public interface OtpService {

    void sendRegistrationOtp(String email);

    boolean verifyRegistrationOtp(String email, String otp);
}
