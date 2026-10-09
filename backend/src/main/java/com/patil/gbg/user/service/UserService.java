package com.patil.gbg.user.service;
import com.patil.gbg.auth.dto.RegisterDto;
import com.patil.gbg.user.dto.UserDto;

public interface UserService {

    UserDto createUser(RegisterDto registerDto);

    UserDto updateUser(UserDto userDto,Long userId);

    //List<UserDto> getAllUser();

    void deleteUser(Long userId);

     UserDto getUserById(Long userId);
}
