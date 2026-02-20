package com.patil.gbg.util;

import com.patil.gbg.dto.SendEmailDto;
import jakarta.mail.internet.MimeMessage;

public interface EmailService {
    void sendEmail(SendEmailDto email);

}
