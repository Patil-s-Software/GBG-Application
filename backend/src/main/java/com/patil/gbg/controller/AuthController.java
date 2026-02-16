package com.patil.gbg.controller;

import com.patil.gbg.dto.AuthRequest;
import com.patil.gbg.dto.RegisterDto;
import com.patil.gbg.dto.UserDto;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.DuplicateResourceException;
import com.patil.gbg.exceptions.OtpValidationException;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.security.CustomUserDetails;
import com.patil.gbg.security.JwtUtil;
import com.patil.gbg.service.OtpService;
import com.patil.gbg.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private UserService userService;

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
    public String login(@RequestBody AuthRequest request) {

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getUsername(), request.getPassword())
        );

        CustomUserDetails user = (CustomUserDetails) authentication.getPrincipal();

        return jwtUtil.generateToken(user);
    }
}
