package com.patil.gbg.email.service;

import com.patil.gbg.email.dto.InviteEmailRequest;
import com.patil.gbg.email.dto.OtpEmailRequest;

public interface EmailService {
    void sendInviteEmail(InviteEmailRequest request);
    void sendEmailOtp(OtpEmailRequest request);
}
