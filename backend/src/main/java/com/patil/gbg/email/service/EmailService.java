package com.patil.gbg.email.service;

import com.patil.gbg.email.dto.InviteEmailRequest;

public interface EmailService {
    void sendInviteEmail(InviteEmailRequest request);
}
