package com.patil.gbg.email.service;

import com.patil.gbg.email.dto.InviteEmailRequest;
import com.patil.gbg.email.util.EmailTemplateBuilder;
import com.sendgrid.Method;
import com.sendgrid.Request;
import com.sendgrid.Response;
import com.sendgrid.SendGrid;
import com.sendgrid.helpers.mail.Mail;
import com.sendgrid.helpers.mail.objects.Content;
import com.sendgrid.helpers.mail.objects.Email;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
public class SendGridEmailServiceImpl implements EmailService {

    private final SendGrid sendGrid;
    private final String defaultFromEmail;
    private final EmailTemplateBuilder templateBuilder;

    public SendGridEmailServiceImpl(SendGrid sendGrid,
                                    String defaultFromEmail,
                                    EmailTemplateBuilder templateBuilder) {
        this.sendGrid = sendGrid;
        this.defaultFromEmail = defaultFromEmail;
        this.templateBuilder = templateBuilder;
    }

    @Override
    public void sendInviteEmail(InviteEmailRequest request) {

        try {
            String htmlContent = templateBuilder.buildInviteTemplate(request);

            Email from = new Email(defaultFromEmail, request.getInviterName());
            Email to = new Email(request.getTo());

            Content content = new Content("text/html", htmlContent);

            Mail mail = new Mail(from, request.getSubject(), to, content);

            Request sendGridRequest = new Request();
            sendGridRequest.setMethod(Method.POST);
            sendGridRequest.setEndpoint("mail/send");
            sendGridRequest.setBody(mail.build());

            Response response = sendGrid.api(sendGridRequest);

            // Optional: Logging
            System.out.println("Email sent. Status Code: " + response.getStatusCode());

        } catch (IOException ex) {
            // Proper production logging instead of print
            System.err.println("Failed to send invite email: " + ex.getMessage());
            // Later we can add retry mechanism here
        }
    }
}
