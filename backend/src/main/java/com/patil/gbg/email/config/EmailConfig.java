package com.patil.gbg.email.config;

import com.sendgrid.SendGrid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class EmailConfig {

    @Value("${sendgrid.api-key}")
    private String apiKey;

    @Value("${sendgrid.from-email}")
    private String fromEmail;

    @Bean
    public SendGrid sendGrid() {
        return new SendGrid(apiKey);
    }

    @Bean
    public String fromEmail() {
        return fromEmail;
    }
}