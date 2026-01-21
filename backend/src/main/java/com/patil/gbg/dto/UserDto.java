package com.patil.gbg.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@NoArgsConstructor
@Data
public class UserDto {

    private String email;

    private String username;

    private String password;

    private String full_name;

    private String avatar_url;

    private String mobile_number;

}
