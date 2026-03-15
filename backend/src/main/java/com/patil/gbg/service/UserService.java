package com.patil.gbg.service;
import com.patil.gbg.dto.RegisterDto;
import com.patil.gbg.dto.UserDto;
import com.patil.gbg.entities.User;
//import org.jspecify.annotations.Nullable; //need to be comment because it from Spring 4 version

public interface UserService {

    UserDto createUser(RegisterDto registerDto);

    UserDto updateUser(UserDto userDto,Long userId);

    //List<UserDto> getAllUser();

    void deleteUser(Long userId);

     UserDto getUserById(Long userId);
}
