package com.zzy.synlog.security;

import java.time.Duration;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "synlog.auth")
public class SynlogAuthProperties {

    private Duration tokenTtl = Duration.ofHours(8);

    private TokenStoreType tokenStore = TokenStoreType.MEMORY;

    public Duration getTokenTtl() {
        return tokenTtl;
    }

    public void setTokenTtl(Duration tokenTtl) {
        this.tokenTtl = tokenTtl;
    }

    public TokenStoreType getTokenStore() {
        return tokenStore;
    }

    public void setTokenStore(TokenStoreType tokenStore) {
        this.tokenStore = tokenStore;
    }

    public enum TokenStoreType {
        MEMORY,
        REDIS
    }
}
