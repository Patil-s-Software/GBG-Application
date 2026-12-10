package com.patil.gbg.history.controller;

import com.patil.gbg.history.entities.History;
import com.patil.gbg.history.service.HistoryService;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.UUID;

@RestController
@RequestMapping("/api/history")
public class HistoryController {

    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @GetMapping
    public ResponseEntity<Page<History>> getHistoryFeed(
            @RequestParam(required = false) UUID groupId,
            @RequestParam(required = false) History.ReferenceType type,
            @RequestParam(required = false) History.Action action,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Page<History> historyPage = historyService.getHistoryFeed(
                groupId, type, action, startDate, endDate, page, size
        );
        return ResponseEntity.ok(historyPage);
    }
}
