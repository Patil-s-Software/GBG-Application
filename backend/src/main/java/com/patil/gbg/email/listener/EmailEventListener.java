package com.patil.gbg.email.listener;

import com.patil.gbg.email.dto.BaseEmailRequest;
import com.patil.gbg.email.dto.InviteEmailRequest;
import com.patil.gbg.email.dto.OtpEmailRequest;
import com.patil.gbg.email.event.EmailEvent;
import com.patil.gbg.email.service.EmailService;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

@Component
public class EmailEventListener {

    private final EmailService emailService;

    public EmailEventListener(EmailService emailService) {
        this.emailService = emailService;
    }

    @Async("emailTaskExecutor")
    @EventListener
    public void handleEmailEvent(EmailEvent event) {

        BaseEmailRequest request = event.getEmailRequest();

        // For InviteEmailRequest
        if (request instanceof InviteEmailRequest inviteRequest) {
            emailService.sendInviteEmail(inviteRequest);
        }
        // For Send Email OTP
        else if (request instanceof OtpEmailRequest otpRequest) {
            emailService.sendEmailOtp(otpRequest);
        }
        else {
            // Optional: for debugging future cases
            throw new IllegalArgumentException("Unsupported email request type: "
                    + request.getClass().getSimpleName());
        }
        // TODO
        // later we can add another event as per need here like settlement_event
    }

}

