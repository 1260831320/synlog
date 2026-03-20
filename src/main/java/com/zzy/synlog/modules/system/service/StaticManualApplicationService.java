package com.zzy.synlog.modules.system.service;

import java.time.Instant;

import com.zzy.synlog.modules.system.dto.UserManualResponse;
import org.springframework.stereotype.Service;

@Service
public class StaticManualApplicationService implements ManualApplicationService {

    @Override
    public UserManualResponse getCurrentManual() {
        return new UserManualResponse(
                "Synlog 使用手册",
                "0.1.0",
                "当前版本已提供登录页、Mock 认证、后端预留接口以及手册加载入口。",
                "INLINE",
                "TEXT",
                """
                1. 登录
                - 当前可以使用 demo.admin / toolbox 进入 Mock 登录流程。

                2. 认证方案
                - 后端认证接口已经预留在 /api/auth。
                - 当前启用了 Spring Security，Token 存储后续可以切换到 Redis。

                3. 手册加载
                - 登录页会调用 /api/system/manual/current。
                - 后续响应可以改为返回 OSS 元数据或 OSS URL，而不需要调整入口位置。
                """.strip(),
                null,
                Instant.parse("2026-03-19T00:00:00Z")
        );
    }
}
