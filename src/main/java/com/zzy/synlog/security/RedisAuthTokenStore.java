package com.zzy.synlog.security;

import java.time.Duration;
import java.util.Optional;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(prefix = "synlog.auth", name = "token-store", havingValue = "redis")
public class RedisAuthTokenStore implements AuthTokenStore {

    private static final String KEY_PREFIX = "synlog:auth:token:";

    private final StringRedisTemplate redisTemplate;

    private final ObjectMapper objectMapper;

    public RedisAuthTokenStore(StringRedisTemplate redisTemplate, ObjectMapper objectMapper) {
        this.redisTemplate = redisTemplate;
        this.objectMapper = objectMapper;
    }

    @Override
    public void save(StoredTokenSession session, Duration ttl) {
        try {
            redisTemplate.opsForValue().set(KEY_PREFIX + session.token(), objectMapper.writeValueAsString(session), ttl);
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to serialize login session", exception);
        }
    }

    @Override
    public Optional<StoredTokenSession> find(String token) {
        String rawValue = redisTemplate.opsForValue().get(KEY_PREFIX + token);

        if (rawValue == null || rawValue.isBlank()) {
            return Optional.empty();
        }

        try {
            return Optional.of(objectMapper.readValue(rawValue, StoredTokenSession.class));
        } catch (JsonProcessingException exception) {
            throw new IllegalStateException("Unable to deserialize login session", exception);
        }
    }

    @Override
    public void remove(String token) {
        redisTemplate.delete(KEY_PREFIX + token);
    }
}
