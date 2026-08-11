package com.patil.gbg.dto;

import com.patil.gbg.user.dto.UserDto;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Data
public class GroupDetailsResponse {

    private UUID id;
    private String name;
    private String description;
    private String category;

    private List<UserDto> members;
    private List<ExpenseResponse> expenses;
    private List<BalanceResponse> balances;

    private BigDecimal userTotalBalance;

}
