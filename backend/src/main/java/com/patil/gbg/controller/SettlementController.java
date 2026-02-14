package com.patil.gbg.controller;

import com.patil.gbg.dto.InitiateSettlementDto;
import com.patil.gbg.dto.SettlementResponseDto;
import com.patil.gbg.entities.Settlement;
import com.patil.gbg.service.SettlementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/settle")
public class SettlementController {

    @Autowired private SettlementService settlementService;

    @PostMapping("/initiate")
    public ResponseEntity<?> initiate(@RequestBody InitiateSettlementDto dto) {
        Settlement tx = settlementService.initiateSettlement(dto);
        return ResponseEntity.ok(tx);
    }

    @GetMapping("/pending")
    public ResponseEntity<List<SettlementResponseDto>> getPending() {
        return ResponseEntity.ok(settlementService.getMyPendingApprovals());
    }

    @PostMapping("/approve/{id}")
    public ResponseEntity<?> approve(@PathVariable UUID id) {
        settlementService.approveSettlement(id);
        return ResponseEntity.ok("Settlement Approved & Balances Cleared");
    }

    @PostMapping("/reject/{id}")
    public ResponseEntity<?> reject(@PathVariable UUID id) {
        settlementService.rejectSettlement(id);
        return ResponseEntity.ok("Settlement Rejected");
    }
}