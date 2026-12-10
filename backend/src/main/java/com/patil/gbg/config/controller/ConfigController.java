package com.patil.gbg.config.controller;
import com.patil.gbg.config.dto.AppConfigResponse;
import com.patil.gbg.enums.GroupCategory;
import com.patil.gbg.enums.SubCategory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/config")
public class ConfigController {

    @GetMapping("/init")
    public ResponseEntity<AppConfigResponse> getInitialConfig() {

        // 1. Dynamically group SubCategories by their parent MainCategory!
        // This single block replaces 30+ lines of hardcoded Map data.
        Map<String, List<String>> categoryTree = Arrays.stream(SubCategory.values())
                .collect(Collectors.groupingBy(
                        sub -> sub.getMainCategory().name(), // Group by MainCategory string
                        Collectors.mapping(Enum::name, Collectors.toList()) // List of SubCategory strings
                ));

        // 2. Build the Response
        AppConfigResponse response = AppConfigResponse.builder()
                .expenseCategories(categoryTree)
                .groupCategories(Arrays.asList(GroupCategory.values()))
                .build();

        return ResponseEntity.ok(response);
    }
}