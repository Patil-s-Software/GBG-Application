package com.patil.gbg.email.dto;

import lombok.Getter;
import lombok.experimental.SuperBuilder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class BaseEmailRequest {

    private String to;
    private String subject;
    private String fromName;
    private String websiteLink;
}