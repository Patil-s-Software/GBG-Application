package com.patil.gbg.util;

import com.patil.gbg.dto.GroupDto;
import com.patil.gbg.dto.UserDto;
import com.patil.gbg.entities.Group;
import com.patil.gbg.entities.User;
import org.springframework.stereotype.Component;

@Component
public class ConvertDto {

    public static User userDtoToUser(UserDto userdto){

        User user = new User();

        user.setEmail(userdto.getEmail());
        user.setFull_name(userdto.getFull_name());
        user.setAvatar_url(userdto.getAvatar_url());
        user.setMobile_number(userdto.getMobile_number());

        return user;

    }

    public static UserDto userToUserdto(User user){

        UserDto userDto = new UserDto();

        userDto.setEmail(user.getEmail());
        userDto.setFull_name(user.getFull_name());
        userDto.setAvatar_url(user.getAvatar_url());
        userDto.setMobile_number(user.getMobile_number());

        return userDto;
    }


    public static GroupDto groupEntityToDto(Group group) {

        GroupDto dto = new GroupDto();
        dto.setGroupName(group.getName());
        dto.setGroupDescription(group.getDescription());
        dto.setCover_photo_url(group.getCover_photo_url());

        return dto;
    }

    public static Group groupDtoToEntity(GroupDto dto, Long createdBy) {

        Group group = new Group();
        group.setName(dto.getGroupName());
        group.setDescription(dto.getGroupDescription());
        group.setCover_photo_url(dto.getCover_photo_url());
        group.setCreatedBy(createdBy);

        // id & created_at are auto handled by JPA
        return group;
    }
}
