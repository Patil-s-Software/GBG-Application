package com.patil.gbg.util;

import com.patil.gbg.dto.SendEmailDto;
import com.patil.gbg.email.util.EmailTemplateBuilder;
import com.sendgrid.*;
import com.sendgrid.helpers.mail.Mail;
import com.sendgrid.helpers.mail.objects.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class EmailServiceImpl implements EmailService {

    @Value("${sendgrid.api-key}")
    private String apiKey;

    @Value("${sendgrid.from-email}")
    private String fromEmail;

    @Autowired
    private EmailTemplateBuilder templateBuilder;

    @Override
    public void sendEmail(SendEmailDto email) {

        String htmlContent = templateBuilder.buildOtpEmailTemplate(
                email.getTo(),
                email.getBody()
        );

        try {
            Email from = new Email(fromEmail);
            Email to = new Email(email.getTo().trim());

            Content content = new Content("text/html", htmlContent);

            Mail mail = new Mail(from, email.getSubject(), to, content);

            SendGrid sg = new SendGrid(apiKey);
            Request request = new Request();

            request.setMethod(Method.POST);
            request.setEndpoint("mail/send");
            request.setBody(mail.build());

            Response response = sg.api(request);


            if (response.getStatusCode() >= 400) {
                throw new RuntimeException("SendGrid error: " + response.getBody());
            }

        } catch (Exception e) {
            throw new RuntimeException(e.getMessage(), e);
        }
    }

    @Override
    public void sendInvitationEmail(String toEmail, String groupName, String userFullName) {

    }

//    @Override
//    public void sendInvitationEmail(String toEmail, String groupName, String userFullName) {
//        String siteUrl = "www.gbg.com";
//        String htmlContent = templateBuilder.buildGroupInvitationTemplate("Friend", userFullName, groupName, siteUrl);
//        MimeMessage message = mailSender.createMimeMessage();
//
//        try {
//            MimeMessageHelper helper =
//                    new MimeMessageHelper(message, true, "UTF-8");
//            helper.setTo(toEmail);
//            helper.setSubject("Use for GBG Platform");
//            helper.setText(htmlContent, true);
//
//            mailSender.send(message);
//        } catch (MessagingException e) {
//            throw new RuntimeException(e);
//        }
//    }
}