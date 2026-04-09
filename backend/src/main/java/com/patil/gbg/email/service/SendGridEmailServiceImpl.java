package com.patil.gbg.email.service;

import com.patil.gbg.email.dto.InviteEmailRequest;
import com.patil.gbg.email.dto.OtpEmailRequest;
import com.patil.gbg.email.util.EmailTemplateBuilder;
import com.patil.gbg.email.util.NameExtractorUtil;
import com.sendgrid.Method;
import com.sendgrid.Request;
import com.sendgrid.Response;
import com.sendgrid.SendGrid;
import com.sendgrid.helpers.mail.Mail;
import com.sendgrid.helpers.mail.objects.Content;
import com.sendgrid.helpers.mail.objects.Email;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Slf4j
@Service
public class SendGridEmailServiceImpl implements EmailService {

    private final SendGrid sendGrid;
    private final String defaultFromEmail;
    private final EmailTemplateBuilder templateBuilder;

    @Value("${spring.application.name}")
    private  String appName;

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
            if (response.getStatusCode() >= 200 && response.getStatusCode() < 300) {
                log.info("Email sent. Status Code: {}", response.getStatusCode());
            }else{
                log.error("Failed to send invitation mail to {} status code {} :",request.getTo(), response.getStatusCode());
            }

        } catch (Throwable ex) {
            log.error("Failed to send invite email: {}", ex.getMessage());
            // TODO
            // Later we can add retry mechanism here
        }
    }
    @Override
    public void sendEmailOtp(OtpEmailRequest request) {
        try {

            String htmlContent = templateBuilder.buildOtpEmailTemplate(NameExtractorUtil.extractNameFromEmail(request.getTo()), request.getOtp());

            Email from = new Email(defaultFromEmail, appName);
            Email to = new Email(request.getTo());

            Content content = new Content("text/html", htmlContent);

            Mail mail = new Mail(from, "Varify your account", to, content);

            Request sendGridRequest = new Request();
            sendGridRequest.setMethod(Method.POST);
            sendGridRequest.setEndpoint("mail/send");
            sendGridRequest.setBody(mail.build());

            Response response = sendGrid.api(sendGridRequest);
            if (response.getStatusCode() != 202) {
                System.out.println(response.getStatusCode()+"  "  + response.getBody());
                log.error("Failed to send OTP email to {}: {}", request.getTo(), response.getBody());
            }else {
                log.info("OTP Email sent successfully to {}. Status Code: {}", request.getTo(), response.getStatusCode());
            }

        } catch (Throwable ex) {
            log.error("Something wrong happens {}: {}", request.getTo(), ex.getMessage());
            // TODO
            // Later we can add retry mechanism here or throw a custom exception
        }
    }}
