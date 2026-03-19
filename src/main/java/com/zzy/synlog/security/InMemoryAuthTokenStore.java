package com.zzy.synlog.security;

import java.time.Duration;
import java.time.Instant;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ConcurrentMap;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "synlog.auth", name = "token-store", havingValue = "memory", matchIfMissing = true)
public class InMemoryAuthTokenStore implements AuthTokenStore {

    private final ConcurrentMap<String, StoredTokenSession> sessions = new ConcurrentHashMap<>();

    @Override
    public void save(StoredTokenSession session, Duration ttl) {
        sessions.put(session.token(), session);
    }

    @Override
    public Optional<StoredTokenSession> find(String token) {
        StoredTokenSession session = sessions.get(token);

        if (session == null) {
            return Optional.empty();
        }

        if (session.expiresAt().isBefore(Instant.now())) {
            sessions.remove(token);
            return Optional.empty();
        }

        return Optional.of(session);
    }

    @Override
    public void remove(String token) {
        sessions.remove(token);
    }
}
