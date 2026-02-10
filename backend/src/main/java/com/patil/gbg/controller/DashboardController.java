package com.patil.gbg.controller;

import com.patil.gbg.dto.DashboardResponse;
import com.patil.gbg.service.DashboardService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    @Autowired
    private DashboardService dashboardService;

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboardSummary() {
        DashboardResponse data = dashboardService.getDashboardSummary();
        return ResponseEntity.ok(data);
    }
}