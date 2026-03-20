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
                        new UserProfileResponse(1L, "demo.admin", "系统管理员", "平台管理员")
                ),
                "demo.viewer",
                new DemoAccount(
                        passwordEncoder.encode("toolbox"),
                        new UserProfileResponse(2L, "demo.viewer", "审阅员", "只读账号")
                )
        );
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        DemoAccount account = demoAccounts.get(request.username());

        if (account == null || !passwordEncoder.matches(request.password(), account.passwordHash())) {
            throw new BadCredentialsException("用户名或密码错误");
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
            throw new BadCredentialsException("缺少访问 Token");
        }

        StoredTokenSession session = authTokenStore.find(token)
                .orElseThrow(() -> new BadCredentialsException("会话已过期，请重新登录"));

        return new LoginResponse(session.token(), "Bearer", session.expiresAt(), session.user());
    }

    private record DemoAccount(String passwordHash, UserProfileResponse user) {
    }
}
