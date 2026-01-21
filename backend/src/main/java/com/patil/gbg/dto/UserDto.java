package com.patil.gbg.dto;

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

    @NotBlank(message = "Mobile number is required")
    @Pattern(regexp = "^\\d{10}$", message = "Only digits are allowed")
    private String mobile_number;

}
