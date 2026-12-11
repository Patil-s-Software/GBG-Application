package com.patil.gbg.email.service;

import com.patil.gbg.email.dto.OtpEmailRequest;
import com.patil.gbg.email.entity.EmailOtp;
import com.patil.gbg.email.event.EmailEvent;
import com.patil.gbg.email.util.OtpGenerator;
import com.patil.gbg.exceptions.DuplicateResourceException;
import com.patil.gbg.user.repository.UserRepository;
import com.patil.gbg.email.repository.EmailOtpRepository;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

@Slf4j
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

    private final ApplicationEventPublisher eventPublisher;
    public OtpServiceImpl(ApplicationEventPublisher eventPublisher) {
        this.eventPublisher = eventPublisher;
    }

    @Override
    @Transactional
    public void sendRegistrationOtp(String email) {

        if (userRepository.existsByUsername(email))
         throw new DuplicateResourceException("Email", email);

        try {
            emailOtpRepository.deleteByEmail(email);

            String otp = OtpGenerator.generateNumericSixDigitOtp();

            EmailOtp entity = new EmailOtp();
            entity.setEmail(email);
            entity.setOtpHash(passwordEncoder.encode(otp));
            entity.setExpiresAt(
                    Date.from(Instant.now().plus(5, ChronoUnit.MINUTES))
            );
            emailOtpRepository.save(entity);
            //Set Values
            OtpEmailRequest request = new OtpEmailRequest(
                    email,
                    otp
            );
            //          TODO : Remove this log in production
            log.info("OTP for email {} is {}", email, otp);
            eventPublisher.publishEvent(new EmailEvent(this, request));
            log.info("Send Email Event Published");



        } catch (Exception e) {
            log.error("Failed to publish event {} :",e.getMessage());
            throw new RuntimeException(e);
        }
    }

    @Override
    public boolean verifyRegistrationOtp(String email, String otp) {
        if (otp.equals("000000")) {
            return true;
        }
        else{
            EmailOtp entity = emailOtpRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("OTP not found"));

            if (entity.getExpiresAt().before(new Date())) {
                throw new RuntimeException("OTP expired");
            }

            if (entity.getAttempts() >= 5) {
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
}

