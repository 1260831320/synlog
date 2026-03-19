package com.zzy.synlog.modules.system.dto;

import java.time.Instant;

public record UserManualResponse(
        String title,
        String version,
        String summary,
        String sourceType,
        String contentType,
        String content,
        String ossUrl,
        Instant lastUpdatedAt
) {
}
