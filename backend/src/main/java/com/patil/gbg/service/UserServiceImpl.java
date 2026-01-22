package com.patil.gbg.service;

import com.patil.gbg.dto.RegisterDto;
import com.patil.gbg.dto.UserDto;
import com.patil.gbg.entities.User;
import com.patil.gbg.exceptions.ResourceNotFoundException;
import com.patil.gbg.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class UserServiceImpl implements UserService{

    private UserRepository userRepository;

    private static final String DEFAULT_AVATAR= "default-pic.svg";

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

        if(user.getAvatar_url() == null)
            user.setAvatar_url(DEFAULT_AVATAR);
        user.setUsername(registerDto.getEmail());

        user.setPassword(passwordEncoder.encode(registerDto.getPassword()));

        User savedUser = userRepository.save(user);

        return userToUserdto(savedUser);

    }

    @Override
    public UserDto updateUser(UserDto userDto, Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(()-> new ResourceNotFoundException("User","Id", userId));

        if(userDto.getAvatar_url() != null)
            user.setAvatar_url(userDto.getAvatar_url());

        if(userDto.getFull_name() != null && user.getFull_name().isEmpty())
            user.setFull_name(userDto.getFull_name());

        if(userDto.getMobile_number() != null)
            user.setMobile_number(userDto.getMobile_number());

        return userToUserdto(userRepository.save(user));
    }

    @Override
    public UserDto getUserById(Long userId) {

        User user = userRepository.findById(userId)
                .orElseThrow(()-> new ResourceNotFoundException("User", "Id", userId));

        return userToUserdto(user);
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

    public User userDtoToUser(UserDto userdto){

        User user = new User();

        user.setEmail(userdto.getEmail());
        user.setFull_name(userdto.getFull_name());
        user.setAvatar_url(userdto.getAvatar_url());
        user.setMobile_number(userdto.getMobile_number());

        return user;

    }

    public UserDto userToUserdto(User user){

        UserDto userDto = new UserDto();

        userDto.setEmail(user.getEmail());
        userDto.setFull_name(user.getFull_name());
        userDto.setAvatar_url(user.getAvatar_url());
        userDto.setMobile_number(user.getMobile_number());

        return userDto;
    }

}
