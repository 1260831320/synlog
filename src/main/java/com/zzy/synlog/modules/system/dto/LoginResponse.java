package com.zzy.synlog.modules.system.dto;

import java.time.Instant;

public record LoginResponse(String token, String tokenType, Instant expiresAt, UserProfileResponse user) {
}
