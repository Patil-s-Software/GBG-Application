package com.patil.gbg.email.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.SuperBuilder;

@Getter
@AllArgsConstructor
@SuperBuilder
public class OtpEmailRequest extends BaseEmailRequest {

    private final String to;
    private final String otp;

}