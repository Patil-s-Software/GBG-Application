package com.patil.gbg.analytics.controller;

import com.patil.gbg.analytics.dto.AnalyticsResponse;
import com.patil.gbg.analytics.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AnalyticsResponse> getDashboardData(
            @RequestParam(defaultValue = "6M") String timeSpan,
            @RequestParam(defaultValue = "MY_SHARE") String viewType) {

        AnalyticsResponse response = analyticsService.getDashboardAnalytics(timeSpan, viewType);
        return ResponseEntity.ok(response);
    }
}