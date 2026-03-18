package com.patil.gbg.email.event;

import com.patil.gbg.email.dto.BaseEmailRequest;
import org.springframework.context.ApplicationEvent;

public class EmailEvent extends ApplicationEvent {

    private final BaseEmailRequest emailRequest;

    public EmailEvent(Object source, BaseEmailRequest emailRequest) {
        super(source);
        this.emailRequest = emailRequest;
    }

    public BaseEmailRequest getEmailRequest() {
        return emailRequest;
    }
}
