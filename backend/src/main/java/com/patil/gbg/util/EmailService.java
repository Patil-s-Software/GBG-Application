package com.patil.gbg.util;

import com.patil.gbg.dto.SendEmailDto;

public interface EmailService {
    void sendEmail(SendEmailDto email);

    void sendInvitationEmail(String toEmail, String groupName, String userFullName);
}
