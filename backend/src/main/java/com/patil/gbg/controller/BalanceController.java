package com.patil.gbg.controller;

import com.patil.gbg.service.BalanceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/test/balance")
public class BalanceController {

    @Autowired
    private BalanceService balanceService;

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllUserBalances() {
        List<Map<String, Object>> balances = balanceService.getAllUserBalances();
        return ResponseEntity.ok(balances);
    }
}
