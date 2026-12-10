package com.patil.gbg.enums;

import lombok.Getter;

@Getter // Lombok automatically generates getMainCategory() for us
public enum SubCategory {
    // Housing
    ROOM_RENT(MainCategory.HOUSING),
    ELECTRICITY_AND_BILLS(MainCategory.HOUSING),
    DOMESTIC_HELP(MainCategory.HOUSING),
    MAINTENANCE(MainCategory.HOUSING),

    // Food & Beverages
    GROCERIES(MainCategory.FOOD_AND_BEVERAGES),
    VEGETABLES_AND_FRUITS(MainCategory.FOOD_AND_BEVERAGES),
    DINING_OUT_AND_DELIVERY(MainCategory.FOOD_AND_BEVERAGES),
    CHAI_AND_SNACKS(MainCategory.FOOD_AND_BEVERAGES),

    // Transportation
    FUEL(MainCategory.TRANSPORTATION),
    PUBLIC_TRANSPORT_AND_CABS(MainCategory.TRANSPORTATION),
    VEHICLE_MAINTENANCE(MainCategory.TRANSPORTATION),

    // Lifestyle & Entertainment
    HOUSEHOLD_SUPPLIES(MainCategory.LIFESTYLE_AND_ENTERTAINMENT),
    MOVIES_AND_EVENTS(MainCategory.LIFESTYLE_AND_ENTERTAINMENT),
    SHOPPING(MainCategory.LIFESTYLE_AND_ENTERTAINMENT),

    // Health & Medical
    PHARMACY(MainCategory.HEALTH_AND_MEDICAL),
    DOCTOR_VISITS(MainCategory.HEALTH_AND_MEDICAL),

    // Misc
    OTHER(MainCategory.MISCELLANEOUS);

    private final MainCategory mainCategory;

    SubCategory(MainCategory mainCategory) {
        this.mainCategory = mainCategory;
    }
}