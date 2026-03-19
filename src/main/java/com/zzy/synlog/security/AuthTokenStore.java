package com.zzy.synlog.security;

import java.time.Duration;
import java.util.Optional;

public interface AuthTokenStore {

    void save(StoredTokenSession session, Duration ttl);

    Optional<StoredTokenSession> find(String token);

    void remove(String token);
}
