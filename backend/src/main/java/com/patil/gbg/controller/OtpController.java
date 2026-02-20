package com.patil.gbg.controller;

import com.patil.gbg.dto.SendEmailDto;
import com.patil.gbg.service.OtpService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import java.util.Map;

@Controller
@RequestMapping("/auth")
public class OtpController {

    @Autowired
    private OtpService otpService;

    @PostMapping("/send-mail")
    public ResponseEntity<String> sendRegistrationOtp(@RequestBody Map<String, String> email){
        otpService.sendRegistrationOtp(email.get("email"));
        return new ResponseEntity<>("Mail sent", HttpStatus.OK);
    }

    @PostMapping("verify-otp")
    public ResponseEntity<String> varifyRegistrationOtp(@RequestBody Map<String,String> payload){

        try {
            otpService.verifyRegistrationOtp(payload.get("email"),payload.get("otp"));
        } catch (Exception e) {
            System.out.println(e.getMessage());
            throw new RuntimeException(e);
        }
        return new ResponseEntity<>("OTP Varified", HttpStatus.OK);
    }

}
