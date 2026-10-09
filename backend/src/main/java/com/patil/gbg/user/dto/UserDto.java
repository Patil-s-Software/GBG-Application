package com.patil.gbg.user.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@Data
public class UserDto {

    private String email;

    @Size(min = 4, message = "Name must be min of 4 character")
    @Pattern(regexp = "^[a-zA-Z ]*$", message = "Only alphabets are allowed")
    private String full_name;

    private String avatar_url;

    @Pattern(regexp = "^(\\d{10})?$", message = "Number Must be exactly 10 digits")
    private String mobile_number;

    private boolean isAdmin = false;

}
