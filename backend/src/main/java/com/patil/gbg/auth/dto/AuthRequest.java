package com.patil.gbg.auth.dto;

import lombok.Data;

@Data
public class AuthRequest {
    private String username;
    private String password;
}

