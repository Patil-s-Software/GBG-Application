package com.patil.gbg.service;

import com.patil.gbg.entities.Expense;
import com.patil.gbg.entities.Settlement;

public interface LedgerService {
    void createLedgerPostingsForExpense(Expense expense);
    void createLedgerPostingsForSettlement(Settlement settlement);
}
