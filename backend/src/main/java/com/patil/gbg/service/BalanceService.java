package com.patil.gbg.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class BalanceService {

    private static final Logger logger = LoggerFactory.getLogger(BalanceService.class);

    @Autowired
    private JdbcTemplate jdbcTemplate;

    public List<Map<String, Object>> getAllUserBalances() {
        logger.info("Fetching all user balances");

        String sql = "SELECT \n" +
                "    payer.user_id AS 'User ID',\n" +
                "    payer.full_name AS 'User Name',\n" +
                "    payer.email,\n" +
                "    borrower.full_name AS 'Owes To / From',\n" +
                "    borrower.user_id AS 'Friend ID',\n" +
                "    borrower.avatar_url,\n" +
                "\n" +
                "    SUM(\n" +
                "        CASE\n" +
                "            WHEN e.payer_id = payer.user_id\n" +
                "            THEN s.amount_owed\n" +
                "            ELSE 0\n" +
                "        END\n" +
                "    ) AS 'I Owe Them',\n" +
                "\n" +
                "    SUM(\n" +
                "        CASE\n" +
                "            WHEN e.payer_id = borrower.user_id\n" +
                "            THEN s.amount_owed\n" +
                "            ELSE 0\n" +
                "        END\n" +
                "    ) AS 'They Owe Me',\n" +
                "\n" +
                "    SUM(\n" +
                "        CASE\n" +
                "            WHEN e.payer_id = borrower.user_id\n" +
                "            THEN s.amount_owed\n" +
                "            ELSE 0\n" +
                "        END\n" +
                "    ) -\n" +
                "    SUM(\n" +
                "        CASE\n" +
                "            WHEN e.payer_id = payer.user_id\n" +
                "            THEN s.amount_owed\n" +
                "            ELSE 0\n" +
                "        END\n" +
                "    ) AS 'Net Balance',\n" +
                "\n" +
                "    CASE\n" +
                "        WHEN\n" +
                "            SUM(CASE WHEN e.payer_id = borrower.user_id THEN s.amount_owed ELSE 0 END) -\n" +
                "            SUM(CASE WHEN e.payer_id = payer.user_id THEN s.amount_owed ELSE 0 END) > 0\n" +
                "        THEN 'OWED (They owe me ↓)'\n" +
                "\n" +
                "        WHEN\n" +
                "            SUM(CASE WHEN e.payer_id = borrower.user_id THEN s.amount_owed ELSE 0 END) -\n" +
                "            SUM(CASE WHEN e.payer_id = payer.user_id THEN s.amount_owed ELSE 0 END) < 0\n" +
                "        THEN 'OWE (I owe them ↑)'\n" +
                "\n" +
                "        ELSE 'SETTLED'\n" +
                "    END AS Status,\n" +
                "\n" +
                "    COUNT(DISTINCT e.expense_id) AS 'Transaction Count'\n" +
                "\n" +
                "FROM users payer\n" +
                "CROSS JOIN users borrower\n" +
                "\n" +
                "LEFT JOIN splits s\n" +
                "    ON s.is_settled = 0\n" +
                "   AND (\n" +
                "        s.user_id = payer.user_id\n" +
                "        OR\n" +
                "        s.user_id = borrower.user_id\n" +
                "   )\n" +
                "\n" +
                "LEFT JOIN expenses e\n" +
                "    ON e.expense_id = s.expense_id\n" +
                "   AND (\n" +
                "        (e.payer_id = payer.user_id AND s.user_id = borrower.user_id)\n" +
                "        OR\n" +
                "        (e.payer_id = borrower.user_id AND s.user_id = payer.user_id)\n" +
                "   )\n" +
                "\n" +
                "WHERE payer.user_id <> borrower.user_id\n" +
                "\n" +
                "GROUP BY\n" +
                "    payer.user_id,\n" +
                "    payer.full_name,\n" +
                "    payer.email,\n" +
                "    borrower.user_id,\n" +
                "    borrower.full_name,\n" +
                "    borrower.avatar_url\n" +
                "\n" +
                "HAVING\n" +
                "    ABS(\n" +
                "        SUM(CASE WHEN e.payer_id = borrower.user_id THEN s.amount_owed ELSE 0 END)\n" +
                "        -\n" +
                "        SUM(CASE WHEN e.payer_id = payer.user_id THEN s.amount_owed ELSE 0 END)\n" +
                "    ) > 0\n" +
                "\n" +
                "ORDER BY\n" +
                "    payer.user_id,\n" +
                "    ABS(\n" +
                "        SUM(CASE WHEN e.payer_id = borrower.user_id THEN s.amount_owed ELSE 0 END)\n" +
                "        -\n" +
                "        SUM(CASE WHEN e.payer_id = payer.user_id THEN s.amount_owed ELSE 0 END)\n" +
                "    ) DESC;";

        return jdbcTemplate.queryForList(sql);
    }
}
