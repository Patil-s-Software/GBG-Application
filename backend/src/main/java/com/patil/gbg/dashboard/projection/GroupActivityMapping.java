package com.patil.gbg.dashboard.projection;

import java.math.BigDecimal;
import java.util.UUID;

public interface GroupActivityMapping {
    UUID getGroupId();
    String getGroupName();
    Long getExpenseCount();
    BigDecimal getTotalSpent();
    String getCategory();
    Integer getMemberCount();
}