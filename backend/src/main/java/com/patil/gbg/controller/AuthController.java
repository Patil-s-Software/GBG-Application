package com.patil.gbg.controller;

import com.patil.gbg.dto.*;
import com.patil.gbg.entities.RefreshToken;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.DuplicateResourceException;
import com.patil.gbg.exceptions.OtpValidationException;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.security.CustomUserDetails;
import com.patil.gbg.security.JwtUtil;
import com.patil.gbg.service.OtpService;
import com.patil.gbg.service.RefreshTokenService;
import com.patil.gbg.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserService userService;

    @Autowired
    private RefreshTokenService refreshTokenService;

    @Autowired
    private OtpService otpService;

   @PostMapping("/register")
    public ResponseEntity<UserDto> createUser(@Valid @RequestBody RegisterDto registerDto){

        if (!otpService.verifyRegistrationOtp(registerDto.getEmail(),registerDto.getOtp())) {
            throw new OtpValidationException("Invalid Otp", registerDto.getOtp());
        }

        UserDto createdUserDto=this.userService.createUser(registerDto);

        return new ResponseEntity<>(createdUserDto, HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<JwtResponse> login(@RequestBody AuthRequest request) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(), request.getPassword())
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();

        // 1. Generate Short-Lived Access Token
        String jwt = jwtUtil.generateToken(userDetails);

        // 2. Generate Long-Lived Refresh Token
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(userDetails.getUserId());

        return ResponseEntity.ok(new JwtResponse(
                jwt,
                refreshToken.getToken(),
                userDetails.getUserId(),
                userDetails.getUsername(),
                userDetails.getUsername()
        ));
    }

    @PostMapping("/refreshtoken")
    public ResponseEntity<?> refreshtoken(@RequestBody TokenRefreshRequest request) {
        String requestRefreshToken = request.getRefreshToken();

        return java.util.Optional.ofNullable(refreshTokenService.findByToken(requestRefreshToken))
                .map(refreshTokenService::verifyExpiration)
                .map(RefreshToken::getUser)
                .map(user -> {
                    // 3. FIXED: Use the new method that accepts the User Entity directly
                    String token = jwtUtil.generateTokenFromEntity(user);

                    return ResponseEntity.ok(new TokenRefreshResponse(token, requestRefreshToken, "Bearer"));
                })
                .orElseThrow(() -> new ResourceNotFoundException("Refresh token is not in database!", "token", requestRefreshToken));
    }
}