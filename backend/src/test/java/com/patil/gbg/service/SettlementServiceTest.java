package com.patil.gbg.service;

import com.patil.gbg.dto.InitiateSettlementDto;
import com.patil.gbg.entities.Settlement;
import com.patil.gbg.entities.Split;
import com.patil.gbg.entities.User;
import com.patil.gbg.enums.PaymentStatus;
import com.patil.gbg.repository.SettlementRepository;
import com.patil.gbg.repository.SplitRepository;
import com.patil.gbg.repository.UserRepository;
import com.patil.gbg.util.LoggedInUserProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SettlementServiceTest {

    @InjectMocks
    private SettlementService settlementService;

    @Mock private SettlementRepository settlementRepository;
    @Mock private SplitRepository splitRepository;
    @Mock private UserRepository userRepository;

    private User payer;
    private User payee;

    @BeforeEach
    void setup() {
        payer = new User();
        payer.setId(1L);

        payee = new User();
        payee.setId(2L);
        payee.setFull_name("Payee");
    }

    // --------------------------------------------------------
    // INITIATE SUCCESS
    // --------------------------------------------------------
    @Test
    void initiateSettlement_success() {

        InitiateSettlementDto dto = new InitiateSettlementDto();
        dto.setPayeeId(2L);
        dto.setNote("note");

        Split split = new Split();
        split.setAmountOwed(BigDecimal.valueOf(100));

        try (MockedStatic<LoggedInUserProvider> mocked = Mockito.mockStatic(LoggedInUserProvider.class)) {
            mocked.when(LoggedInUserProvider::getUserId).thenReturn(1L);

            when(userRepository.findById(1L)).thenReturn(Optional.of(payer));
            when(userRepository.findById(2L)).thenReturn(Optional.of(payee));
            when(splitRepository.findActiveSplitsBetweenUsers(1L, 2L)).thenReturn(List.of(split));
            when(settlementRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

            Settlement result = settlementService.initiateSettlement(dto);

            assertNotNull(result);
            assertEquals(BigDecimal.valueOf(100), result.getAmount());
        }
    }

    // --------------------------------------------------------
    // INITIATE NO DEBT
    // --------------------------------------------------------
    @Test
    void initiateSettlement_noDebt_shouldThrow() {

        InitiateSettlementDto dto = new InitiateSettlementDto();
        dto.setPayeeId(2L);

        try (MockedStatic<LoggedInUserProvider> mocked = Mockito.mockStatic(LoggedInUserProvider.class)) {
            mocked.when(LoggedInUserProvider::getUserId).thenReturn(1L);

            when(userRepository.findById(1L)).thenReturn(Optional.of(payer));
            when(userRepository.findById(2L)).thenReturn(Optional.of(payee));
            when(splitRepository.findActiveSplitsBetweenUsers(1L, 2L)).thenReturn(List.of());

            RuntimeException ex = assertThrows(RuntimeException.class,
                    () -> settlementService.initiateSettlement(dto));

            assertTrue(ex.getMessage().contains("active debts"));
        }
    }

    // --------------------------------------------------------
    // APPROVE SUCCESS
    // --------------------------------------------------------
    @Test
    void approveSettlement_success() {

        UUID txId = UUID.randomUUID();

        Settlement tx = new Settlement();
        tx.setId(txId);
        tx.setPayee(payee);
        tx.setPayer(payer);
        tx.setStatus(PaymentStatus.PENDING);
        tx.setAmount(BigDecimal.valueOf(100));

        Split split = new Split();
        split.setAmountOwed(BigDecimal.valueOf(100));

        try (MockedStatic<LoggedInUserProvider> mocked = Mockito.mockStatic(LoggedInUserProvider.class)) {
            mocked.when(LoggedInUserProvider::getUserId).thenReturn(2L);

            when(settlementRepository.findById(txId)).thenReturn(Optional.of(tx));
            when(splitRepository.findActiveSplitsBetweenUsers(1L, 2L)).thenReturn(List.of(split));

            settlementService.approveSettlement(txId);

            verify(settlementRepository).save(tx);
            verify(splitRepository).saveAll(any());
        }
    }

    // --------------------------------------------------------
    // APPROVE UNAUTHORIZED
    // --------------------------------------------------------
    @Test
    void approveSettlement_unauthorized() {

        UUID txId = UUID.randomUUID();

        Settlement tx = new Settlement();
        tx.setPayee(payee);
        tx.setStatus(PaymentStatus.PENDING);

        try (MockedStatic<LoggedInUserProvider> mocked = Mockito.mockStatic(LoggedInUserProvider.class)) {
            mocked.when(LoggedInUserProvider::getUserId).thenReturn(99L);

            when(settlementRepository.findById(txId)).thenReturn(Optional.of(tx));

            assertThrows(RuntimeException.class,
                    () -> settlementService.approveSettlement(txId));
        }
    }

    // --------------------------------------------------------
    // REJECT SUCCESS
    // --------------------------------------------------------
    @Test
    void rejectSettlement_success() {

        UUID txId = UUID.randomUUID();

        Settlement tx = new Settlement();
        tx.setPayee(payee);

        try (MockedStatic<LoggedInUserProvider> mocked = Mockito.mockStatic(LoggedInUserProvider.class)) {
            mocked.when(LoggedInUserProvider::getUserId).thenReturn(2L);

            when(settlementRepository.findById(txId)).thenReturn(Optional.of(tx));

            settlementService.rejectSettlement(txId);

            assertEquals(PaymentStatus.REJECTED, tx.getStatus());
            verify(settlementRepository).save(tx);
        }
    }

    // --------------------------------------------------------
    // GET PENDING APPROVALS
    // --------------------------------------------------------
    @Test
    void getMyPendingApprovals_success() {

        Settlement settlement = new Settlement();

        try (MockedStatic<LoggedInUserProvider> mockedUser = Mockito.mockStatic(LoggedInUserProvider.class);
             MockedStatic<com.patil.gbg.util.ConvertDto> mockedConvert = Mockito.mockStatic(com.patil.gbg.util.ConvertDto.class)) {

            mockedUser.when(LoggedInUserProvider::getUserId).thenReturn(2L);

            when(settlementRepository.findByPayeeIdAndStatus(2L, PaymentStatus.PENDING))
                    .thenReturn(List.of(settlement));

            mockedConvert.when(() -> com.patil.gbg.util.ConvertDto.settlementToDto(any()))
                    .thenReturn(new com.patil.gbg.dto.SettlementResponseDto());

            var result = settlementService.getMyPendingApprovals();

            assertEquals(1, result.size());
        }
    }
}