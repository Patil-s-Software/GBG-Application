package com.patil.gbg.util;

import com.patil.gbg.dto.GroupDto;
import com.patil.gbg.dto.SettlementResponseDto;
import com.patil.gbg.enums.GroupCategory;
import com.patil.gbg.user.dto.UserDto;
import com.patil.gbg.group.entities.Group;
import com.patil.gbg.settlement.entities.Settlement;
import com.patil.gbg.user.entities.User;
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
        dto.setGroupCategory(String.valueOf(group.getGroupCategory()));

        return dto;
    }

    public static Group groupDtoToEntity(GroupDto dto, Long createdBy) {

        Group group = new Group();
        group.setName(dto.getGroupName());
        group.setDescription(dto.getGroupDescription());
        group.setGroupCategory(GroupCategory.valueOf(dto.getGroupCategory()));
        group.setCreatedBy(createdBy);

        return group;
    }

    public static SettlementResponseDto settlementToDto(Settlement tx) {
        SettlementResponseDto dto = new SettlementResponseDto();
//        dto.setId(tx.getId());
//        dto.setAmount(tx.getAmount());
//        dto.setMode(tx.getMode());
//        dto.setStatus(tx.getStatus());
//        dto.setReferenceId(tx.getReferenceId());
//        dto.setCreatedAt(tx.getCreatedAt());
//
//        // Map Payer (Safe)
//        UserDto payerDto = new UserDto();
//        payerDto.setFull_name(tx.getPayer().getFull_name());
//        payerDto.setAvatar_url(tx.getPayer().getAvatar_url());
//        payerDto.setEmail(tx.getPayer().getEmail());
//        payerDto.setMobile_number(tx.getPayer().getMobile_number());
//        dto.setPayer(payerDto);
//
//        // Map Payee (Safe)
//        UserDto payeeDto = new UserDto();
//        payeeDto.setFull_name(tx.getPayee().getFull_name());
//        payeeDto.setAvatar_url(tx.getPayee().getAvatar_url());
//        payeeDto.setEmail(tx.getPayee().getEmail());
//        payeeDto.setMobile_number(tx.getPayee().getMobile_number());
//        dto.setPayee(payeeDto);

        return dto;
    }
}
