package com.patil.gbg.service;

import com.patil.gbg.dto.RegisterDto;
import com.patil.gbg.dto.UserDto;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.ConvertDto;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class UserServiceImpl implements UserService{

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthenticationManager authenticationManager;


    public UserServiceImpl(UserRepository userRepository){
        this.userRepository=userRepository;
    }

    @Override
    public UserDto createUser(RegisterDto registerDto) {

        User user = new User();

        user.setEmail(registerDto.getEmail());
        user.setFull_name(registerDto.getFull_name());

        user.setUsername(registerDto.getEmail());

        user.setPassword(passwordEncoder.encode(registerDto.getPassword()));

        User savedUser = userRepository.save(user);

        return ConvertDto.userToUserdto(savedUser);

    }

    @Override
    public UserDto updateUser(UserDto userDto, Long userId) {

        System.out.println("Avatar: " + userDto.getAvatar_url());

        User user = userRepository.findById(userId)
                .orElseThrow(()-> new ResourceNotFoundException("User","Id", userId));

        if(userDto.getAvatar_url() != null)
            user.setAvatar_url(userDto.getAvatar_url());

        if(userDto.getFull_name() != null && !userDto.getFull_name().isEmpty())
            user.setFull_name(userDto.getFull_name());

        if(userDto.getMobile_number() != null)
            user.setMobile_number(userDto.getMobile_number());

        return ConvertDto.userToUserdto(userRepository.save(user));
    }


    public UserDto getUserById(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(()-> new ResourceNotFoundException("User", "Id", userId));

        return ConvertDto.userToUserdto(user);
    }


    //TO do in future
//    @Override
//    public List<UserDto> getAllUser() {
//        return userRepository.findAll()
//                .stream()
//                .map(this::userToUserdto)
//                .toList();
//    }

    @Override
    public void deleteUser(Long userId) {

        User user=this.userRepository.findById(userId)
                .orElseThrow(()-> new ResourceNotFoundException("User","Id",userId));

        userRepository.delete(user);
    }



}
