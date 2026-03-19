package com.zzy.synlog.modules.system.service;

import java.time.Instant;

import com.zzy.synlog.modules.system.dto.UserManualResponse;
import org.springframework.stereotype.Service;

@Service
public class StaticManualApplicationService implements ManualApplicationService {

    @Override
    public UserManualResponse getCurrentManual() {
        return new UserManualResponse(
                "Synlog User Manual",
                "0.1.0",
                "Login, mock auth, reserved backend contracts, and manual delivery are available in this build.",
                "INLINE",
                "TEXT",
                """
                1. Login
                - Use demo.admin / toolbox for the current mock login flow.

                2. Authentication plan
                - Backend auth endpoints are reserved under /api/auth.
                - Spring Security is enabled and the token store can later switch to Redis.

                3. Manual delivery
                - The login page calls /api/system/manual/current.
                - The response can later return OSS metadata or an OSS URL without moving the entry point.
                """.strip(),
                null,
                Instant.parse("2026-03-19T00:00:00Z")
        );
    }
}
