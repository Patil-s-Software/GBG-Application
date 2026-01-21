package com.patil.gbg.service;
import com.patil.gbg.dto.UserDto;

public interface UserService {

    UserDto createUser(UserDto user);

    UserDto updateUser(UserDto userDto,Long userId);

    UserDto getUserById(Long userId);

    //List<UserDto> getAllUser();

    void deleteUser(Long userId);

}
