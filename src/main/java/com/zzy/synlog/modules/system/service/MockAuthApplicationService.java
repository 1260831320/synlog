package com.zzy.synlog.modules.system.service;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

import com.zzy.synlog.modules.system.dto.LoginRequest;
import com.zzy.synlog.modules.system.dto.LoginResponse;
import com.zzy.synlog.modules.system.dto.UserProfileResponse;
import com.zzy.synlog.security.AuthTokenStore;
import com.zzy.synlog.security.StoredTokenSession;
import com.zzy.synlog.security.SynlogAuthProperties;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class MockAuthApplicationService implements AuthApplicationService {

    private final AuthTokenStore authTokenStore;

    private final SynlogAuthProperties authProperties;

    private final PasswordEncoder passwordEncoder;

    private final Map<String, DemoAccount> demoAccounts;

    public MockAuthApplicationService(
            AuthTokenStore authTokenStore,
            SynlogAuthProperties authProperties,
            PasswordEncoder passwordEncoder
    ) {
        this.authTokenStore = authTokenStore;
        this.authProperties = authProperties;
        this.passwordEncoder = passwordEncoder;
        this.demoAccounts = Map.of(
                "demo.admin",
                new DemoAccount(
                        passwordEncoder.encode("toolbox"),
                        new UserProfileResponse(1L, "demo.admin", "System Admin", "Platform Admin")
                ),
                "demo.viewer",
                new DemoAccount(
                        passwordEncoder.encode("toolbox"),
                        new UserProfileResponse(2L, "demo.viewer", "Reviewer", "Read Only")
                )
        );
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        DemoAccount account = demoAccounts.get(request.username());

        if (account == null || !passwordEncoder.matches(request.password(), account.passwordHash())) {
            throw new BadCredentialsException("Invalid username or password");
        }

        Instant expiresAt = Instant.now().plus(authProperties.getTokenTtl());
        String token = "syn_" + UUID.randomUUID().toString().replace("-", "");
        StoredTokenSession session = new StoredTokenSession(token, account.user(), expiresAt);
        authTokenStore.save(session, authProperties.getTokenTtl());
        return new LoginResponse(token, "Bearer", expiresAt, account.user());
    }

    @Override
    public void logout(String token) {
        if (StringUtils.hasText(token)) {
            authTokenStore.remove(token);
        }
    }

    @Override
    public LoginResponse currentSession(String token) {
        if (!StringUtils.hasText(token)) {
            throw new BadCredentialsException("Missing access token");
        }

        StoredTokenSession session = authTokenStore.find(token)
                .orElseThrow(() -> new BadCredentialsException("Session expired, please login again"));

        return new LoginResponse(session.token(), "Bearer", session.expiresAt(), session.user());
    }

    private record DemoAccount(String passwordHash, UserProfileResponse user) {
    }
}
