package com.patil.gbg.email.dto;

import lombok.Getter;
import lombok.experimental.SuperBuilder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Getter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
public class InviteEmailRequest extends BaseEmailRequest {

    private String invitedUserName;
    private String inviterName;
    private String message;
}