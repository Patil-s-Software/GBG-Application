package com.patil.gbg.email.exception;

public class OtpValidationException extends RuntimeException {
    private String message;
    private String otp;

    public OtpValidationException(String message, String otp) {
        super(String.format("%s" + " %s", message, otp));
        this.message = message;
        this.otp = otp;
    }
}
