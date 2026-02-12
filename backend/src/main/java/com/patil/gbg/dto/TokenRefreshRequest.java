package com.patil.gbg.dto;
import lombok.Data;

@Data
public class TokenRefreshRequest {
    private String refreshToken;
}