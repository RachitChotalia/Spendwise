package com.spendwise.integration;

import org.junit.jupiter.api.extension.ConditionEvaluationResult;
import org.junit.jupiter.api.extension.ExecutionCondition;
import org.junit.jupiter.api.extension.ExtensionContext;

import java.net.InetSocketAddress;
import java.net.Socket;

/**
 * Skips live integration tests cleanly when local PostgreSQL (5432) or Redis (6379)
 * are unreachable (e.g. offline CI or sandboxed builds without Docker services).
 */
public class RequiresLocalInfraCondition implements ExecutionCondition {

    @Override
    public ConditionEvaluationResult evaluateExecutionCondition(ExtensionContext context) {
        if (!isReachable("localhost", 5432)) {
            return ConditionEvaluationResult.disabled("PostgreSQL on localhost:5432 is not reachable");
        }
        if (!isReachable("localhost", 6379)) {
            return ConditionEvaluationResult.disabled("Redis on localhost:6379 is not reachable");
        }
        return ConditionEvaluationResult.enabled("PostgreSQL and Redis are available");
    }

    private boolean isReachable(String host, int port) {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress(host, port), 400);
            return true;
        } catch (Exception ex) {
            return false;
        }
    }
}
