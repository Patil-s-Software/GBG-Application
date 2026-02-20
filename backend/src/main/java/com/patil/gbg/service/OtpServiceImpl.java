package com.patil.gbg.service;

import com.patil.gbg.dto.SendEmailDto;
import com.patil.gbg.entities.EmailOtp;
import com.patil.gbg.exceptions.DuplicateResourceException;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.EmailService;
import com.patil.gbg.repository.EmailOtpRepository;
import jakarta.mail.internet.MimeMessage;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.Random;

@Service
@Transactional
public class OtpServiceImpl implements OtpService {

    @Autowired
    private  EmailOtpRepository emailOtpRepository;

    @Autowired
    private EmailService emailService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void sendRegistrationOtp(String email) {

        if (userRepository.existsByUsername(email))
         throw new DuplicateResourceException("Email", email);

        emailOtpRepository.deleteByEmail(email);

        String otp = String.valueOf(100000 + new Random().nextInt(900000));

        EmailOtp entity = new EmailOtp();
        entity.setEmail(email);
        entity.setOtpHash(passwordEncoder.encode(otp));
        entity.setExpiresAt(
                Date.from(Instant.now().plus(5, ChronoUnit.MINUTES))
        );
        emailOtpRepository.save(entity);
        SendEmailDto mail = new SendEmailDto();
        mail.setTo(email);
        mail.setBody(otp);
        mail.setSubject("OTP for GBG email verification");
        emailService.sendEmail(mail);
    }

    @Override
    public boolean verifyRegistrationOtp(String email, String otp) {

        EmailOtp entity = emailOtpRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("OTP not found"));

        if (entity.getExpiresAt().before(new Date())) {
            throw new RuntimeException("OTP expired");
        }

        if (entity.getAttempts() >= 5){
            throw new RuntimeException("Maximum Attempt Reach");
        }

        if (!passwordEncoder.matches(otp, entity.getOtpHash())) {
            entity.setAttempts(entity.getAttempts() + 1);
            emailOtpRepository.save(entity);
            return false;
        }

        entity.setUsed(true);
        emailOtpRepository.save(entity);

        return true;
    }
}

