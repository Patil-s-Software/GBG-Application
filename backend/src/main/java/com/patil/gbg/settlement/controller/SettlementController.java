package com.patil.gbg.settlement.controller;

import com.patil.gbg.settlement.dto.SettlementRequest;
import com.patil.gbg.settlement.dto.SettlementResponse;
import com.patil.gbg.settlement.entities.Settlement;
import com.patil.gbg.settlement.service.SettlementService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/settlements")
public class SettlementController {

    private final SettlementService settlementService;

    public SettlementController(SettlementService settlementService) {
        this.settlementService = settlementService;
    }

    // 1. RECORD A NEW PAYMENT
    @PostMapping
    public ResponseEntity<?> recordSettlement(@RequestBody SettlementRequest request) {
        try {
            Settlement newSettlement = settlementService.recordSettlement(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(SettlementResponse.fromEntity(newSettlement));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    // 2. GET MY SETTLEMENT HISTORY
    @GetMapping
    public ResponseEntity<List<SettlementResponse>> getMySettlements() {
        List<Settlement> settlements = settlementService.getMySettlements();

        List<SettlementResponse> responseList = settlements.stream()
                .map(SettlementResponse::fromEntity)
                .collect(Collectors.toList());

        return ResponseEntity.ok(responseList);
    }

    // 3. GET A SPECIFIC SETTLEMENT BY ID
    @GetMapping("/{id}")
    public ResponseEntity<?> getSettlementById(@PathVariable Long id) {
        try {
            Settlement settlement = settlementService.getSettlementById(id);
            return ResponseEntity.ok(SettlementResponse.fromEntity(settlement));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<List<SettlementResponse>> getPendingApprovals() {
        List<Settlement> pendingSettlements = settlementService.getPendingApprovals();

        List<SettlementResponse> responseList = pendingSettlements.stream()
                .map(SettlementResponse::fromEntity)
                .collect(Collectors.toList());

        return ResponseEntity.ok(responseList);
    }

    @PostMapping("/approve/{id}")
    public ResponseEntity<?> approveSettlement(@PathVariable Long id) {
        try {
            Settlement settlement = settlementService.approveSettlement(id);
            return ResponseEntity.ok(SettlementResponse.fromEntity(settlement));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }

    @PostMapping("/reject/{id}")
    public ResponseEntity<?> rejectSettlement(@PathVariable Long id) {
        try {
            Settlement settlement = settlementService.rejectSettlement(id);
            return ResponseEntity.ok(SettlementResponse.fromEntity(settlement));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(e.getMessage());
        }
    }
}