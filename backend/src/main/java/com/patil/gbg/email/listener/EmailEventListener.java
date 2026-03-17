package com.patil.gbg.email.listener;

import com.patil.gbg.email.dto.BaseEmailRequest;
import com.patil.gbg.email.dto.InviteEmailRequest;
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

        // For now, we only support InviteEmailRequest
        if (request instanceof InviteEmailRequest inviteRequest) {
            emailService.sendInviteEmail(inviteRequest);
        }

        // TODO
        // later we can add another event as per need here like otp_event, settlement_event
    }
}

