package com.zzy.synlog.security;

import java.time.Instant;

import com.zzy.synlog.modules.system.dto.UserProfileResponse;

public record StoredTokenSession(String token, UserProfileResponse user, Instant expiresAt) {
}
