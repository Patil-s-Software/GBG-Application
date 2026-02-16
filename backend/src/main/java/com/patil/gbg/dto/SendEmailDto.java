package com.patil.gbg.dto;

import lombok.Data;

@Data
public class SendEmailDto {
    private String to;
    private String subject;
    private String body;

}
