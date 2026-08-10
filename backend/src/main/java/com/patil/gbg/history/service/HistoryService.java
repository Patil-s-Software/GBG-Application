package com.patil.gbg.history.service;

import com.patil.gbg.history.entities.History;
import com.patil.gbg.history.repository.HistoryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
public class HistoryService {

    private final HistoryRepository historyRepository;

    public HistoryService(HistoryRepository historyRepository) {
        this.historyRepository = historyRepository;
    }

    @Transactional
    public void logAction(UUID groupId, History.ReferenceType type, Long idRefType, History.Action action, BigDecimal amount) {
        History history = new History();
        history.setGroupId(groupId);
        history.setType(type);
        history.setIdRefType(idRefType);
        history.setAction(action);
        history.setAmount(amount);
        history.setTime(LocalDateTime.now());
        history.setDeleted(false);

        historyRepository.save(history);
    }

    // --- Filtered Feed with Pagination ---
    @Transactional(readOnly = true)
    public Page<History> getHistoryFeed(
            UUID groupId,
            History.ReferenceType type,
            History.Action action,
            LocalDateTime startDate,
            LocalDateTime endDate,
            int page,
            int size) {

        // PageRequest handles LIMIT and OFFSET under the hood
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "time"));

        return historyRepository.findFilteredHistory(groupId, type, action, startDate, endDate, pageable);
    }
}