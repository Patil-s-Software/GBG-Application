package com.patil.gbg.controller;

import com.patil.gbg.dto.ApiResponse;
import com.patil.gbg.dto.UserDto;
import com.patil.gbg.entities.User;
import com.patil.gbg.service.UserService;
import com.patil.gbg.util.ConvertDto;
import com.patil.gbg.util.LoggedInUserProvider;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/user")
public class UserController {

    @Autowired
    private ConvertDto convertDto;

    @Autowired
    private UserService userService;

    @PatchMapping
    public ResponseEntity<UserDto> updateUser(@Valid @RequestBody UserDto userDto) {

        Long userId = LoggedInUserProvider.getUserId();
        UserDto updateuser = userService.updateUser(userDto, userId);
        return ResponseEntity.ok(updateuser);
    }

    @DeleteMapping
    public ResponseEntity<ApiResponse> deleteUser(@PathVariable("userId") Long userId) {
        this.userService.deleteUser(userId);
        return new ResponseEntity<ApiResponse>(new ApiResponse("User deleted Successfully", true), HttpStatus.OK);
    }

    @GetMapping
    public ResponseEntity<UserDto> getSingleUsers(){

        Long userId = LoggedInUserProvider.getUserId();
        return ResponseEntity.ok(convertDto.userToUserdto(userService.getUserById(userId)));
    }

//    @GetMapping("/{userID}")
//    public User getUsers(@PathVariable Long userId){
//
//        return userService.getUserById(userId);
//    }


}
