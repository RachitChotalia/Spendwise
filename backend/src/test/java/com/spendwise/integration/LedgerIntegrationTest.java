package com.spendwise.integration;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataAccessException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.LocalDate;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * End-to-end integration tests exercising real PostgreSQL (Flyway V1-V9 + triggers)
 * and Redis (idempotency Lua script).
 */
@ExtendWith(RequiresLocalInfraCondition.class)
@SpringBootTest
@AutoConfigureMockMvc
class LedgerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;
    @Autowired
    private ObjectMapper objectMapper;
    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Autowired
    private TransactionTemplate transactionTemplate;

    @Test
    void ledgerEndToEnd_idempotencyReversalTransferAndCategoryArchive() throws Exception {
        String email = "int_" + UUID.randomUUID().toString().substring(0, 8) + "@spendwise.test";
        String regBody = objectMapper.writeValueAsString(new RegPayload("Integration User", email, "Password123!"));

        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(regBody))
                .andExpect(status().isOk())
                .andReturn();

        Cookie authCookie = regRes.getResponse().getCookie("sw_token");
        assertThat(authCookie).isNotNull();

        JsonNode accounts = objectMapper.readTree(
                mockMvc.perform(get("/api/accounts").cookie(authCookie))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString());
        JsonNode categories = objectMapper.readTree(
                mockMvc.perform(get("/api/categories").cookie(authCookie))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString());

        String cashId = findIdByField(accounts, "name", "Cash");
        String bankId = findIdByField(accounts, "name", "Bank Account");
        String invId = findIdByField(accounts, "name", "Investments");
        String expenseId = findIdByField(accounts, "accountType", "EXPENSE");
        String usedCatId = categories.get(0).get("id").asText();

        String today = LocalDate.now().toString();
        String txBody = """
                {
                  "description": "Integration Dinner",
                  "entryDate": "%s",
                  "categoryId": "%s",
                  "lines": [
                    { "accountId": "%s", "amount": 1200.00 },
                    { "accountId": "%s", "amount": -1200.00 }
                  ]
                }
                """.formatted(today, usedCatId, expenseId, cashId);

        String idemKey = UUID.randomUUID().toString();

        // 1. Create transaction
        JsonNode created = objectMapper.readTree(
                mockMvc.perform(post("/api/transactions")
                                .cookie(authCookie)
                                .header("Idempotency-Key", idemKey)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(txBody))
                        .andExpect(status().isCreated())
                        .andReturn().getResponse().getContentAsString());
        String txId = created.get("id").asText();

        // 2. Replay with identical Idempotency-Key returns same entry
        JsonNode replayed = objectMapper.readTree(
                mockMvc.perform(post("/api/transactions")
                                .cookie(authCookie)
                                .header("Idempotency-Key", idemKey)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(txBody))
                        .andExpect(status().isCreated())
                        .andReturn().getResponse().getContentAsString());
        assertThat(replayed.get("id").asText()).isEqualTo(txId);

        // 3. Database immutability trigger blocks raw DELETE on journal_entries
        assertThatThrownBy(() ->
                jdbcTemplate.update("DELETE FROM journal_entries WHERE id = ?", UUID.fromString(txId)))
                .isInstanceOf(DataAccessException.class)
                .hasMessageContaining("immutable");

        // 4. Budget check reflects ₹1,200 spend -> EXCEEDED
        String budgetBody = """
                { "categoryId": "%s", "monthlyLimit": 1000.00, "alertThresholdPct": 80 }
                """.formatted(usedCatId);
        JsonNode budgetRes = objectMapper.readTree(
                mockMvc.perform(post("/api/budgets")
                                .cookie(authCookie)
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(budgetBody))
                        .andExpect(status().isCreated())
                        .andReturn().getResponse().getContentAsString());
        assertThat(budgetRes.get("status").asText()).isEqualTo("EXCEEDED");

        // 5. Transfer ₹500 Bank -> Investments does not inflate expense summary
        String transferBody = """
                {
                  "fromAccountId": "%s",
                  "toAccountId": "%s",
                  "amount": 500.00,
                  "description": "SIP",
                  "entryDate": "%s"
                }
                """.formatted(bankId, invId, today);
        mockMvc.perform(post("/api/transactions/transfer")
                        .cookie(authCookie)
                        .header("Idempotency-Key", UUID.randomUUID().toString())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(transferBody))
                .andExpect(status().isCreated());

        // 6. Reverse expense via contra-entry -> resets budget spend to 0
        mockMvc.perform(delete("/api/transactions/" + txId).cookie(authCookie))
                .andExpect(status().isOk());

        JsonNode budgetsAfter = objectMapper.readTree(
                mockMvc.perform(get("/api/budgets").cookie(authCookie))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString());
        assertThat(budgetsAfter.get(0).get("spent").asDouble()).isEqualTo(0.0);
        assertThat(budgetsAfter.get(0).get("status").asText()).isEqualTo("HEALTHY");

        // 7. Removing a used category soft-archives without violating journal_entries immutability
        mockMvc.perform(delete("/api/categories/" + usedCatId).cookie(authCookie))
                .andExpect(status().isNoContent());

        JsonNode categoriesAfter = objectMapper.readTree(
                mockMvc.perform(get("/api/categories").cookie(authCookie))
                        .andExpect(status().isOk())
                        .andReturn().getResponse().getContentAsString());
        assertThat(categoriesAfter.size()).isEqualTo(categories.size() - 1);
    }

    @Test
    void deferredBalanceTrigger_rejectsUnbalancedDirectSqlCommit() {
        String email = "trig_" + UUID.randomUUID().toString().substring(0, 8) + "@spendwise.test";
        UUID userId = jdbcTemplate.queryForObject(
                "INSERT INTO users (email, password, full_name) VALUES (?, 'hash', 'Trigger User') RETURNING id",
                UUID.class, email);
        UUID accountId = jdbcTemplate.queryForObject(
                "INSERT INTO accounts (user_id, name, account_type) VALUES (?, 'Cash', 'ASSET') RETURNING id",
                UUID.class, userId);

        assertThatThrownBy(() -> transactionTemplate.executeWithoutResult(status -> {
            UUID entryId = jdbcTemplate.queryForObject(
                    "INSERT INTO journal_entries (user_id, description) VALUES (?, 'Unbalanced SQL') RETURNING id",
                    UUID.class, userId);
            jdbcTemplate.update(
                    "INSERT INTO journal_lines (journal_entry_id, account_id, amount) VALUES (?, ?, 250.00)",
                    entryId, accountId);
        })).isInstanceOf(DataAccessException.class)
                .hasStackTraceContaining("unbalanced");
    }

    private String findIdByField(JsonNode array, String field, String expected) {
        for (JsonNode node : array) {
            if (expected.equals(node.get(field).asText())) {
                return node.get("id").asText();
            }
        }
        throw new IllegalStateException("No node matching " + field + "=" + expected);
    }

    private record RegPayload(String fullName, String email, String password) {}
}
