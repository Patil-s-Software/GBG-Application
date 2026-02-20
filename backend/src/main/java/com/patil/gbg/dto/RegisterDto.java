package com.patil.gbg.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@Data
public class RegisterDto {

    @NotBlank(message = "Email is required")
//    @Email(message = "Please enter a valid email address")
    @Pattern(regexp = "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$", message = "Please enter a valid email address")
    private String email;

    @NotBlank(message = "Password is required")
    @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}$", message = "Password must be strong")
    private String password;

    @NotBlank(message = "Full name is required")
    @Size(min = 4, max = 50, message = "Full name must be at least 4 characters")
    @Pattern(regexp = "^[a-zA-Z ]*$", message = "Only alphabets are allowed")
    private String full_name;

    @NotBlank(message = "Please Enter Otp")
    @Pattern(regexp = "^\\d{6}$", message = "Enter only 6 digit valid otp")
    private String otp;

}
