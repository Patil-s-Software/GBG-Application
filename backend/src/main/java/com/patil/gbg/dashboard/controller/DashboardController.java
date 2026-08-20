package com.patil.gbg.dashboard.controller;

import com.patil.gbg.dashboard.dto.DashboardResponse;
import com.patil.gbg.dashboard.service.DashboardService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboardData(
            @RequestParam(defaultValue = "1") int months) {

        log.info("Fetching dashboard data for the last {} months", months);
        DashboardResponse response = dashboardService.getDashboardData(months);
        return ResponseEntity.ok(response);
    }
}