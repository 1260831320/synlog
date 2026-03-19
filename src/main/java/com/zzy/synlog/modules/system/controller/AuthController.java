package com.zzy.synlog.modules.system.controller;

import com.zzy.synlog.common.api.ApiResponse;
import com.zzy.synlog.modules.system.dto.LoginRequest;
import com.zzy.synlog.modules.system.dto.LoginResponse;
import com.zzy.synlog.modules.system.service.AuthApplicationService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthApplicationService authApplicationService;

    public AuthController(AuthApplicationService authApplicationService) {
        this.authApplicationService = authApplicationService;
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.success(authApplicationService.login(request));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(HttpServletRequest request) {
        authApplicationService.logout(resolveBearerToken(request));
        return ApiResponse.success("logout success", (Void) null);
    }

    @GetMapping("/session")
    public ApiResponse<LoginResponse> currentSession(HttpServletRequest request) {
        return ApiResponse.success(authApplicationService.currentSession(resolveBearerToken(request)));
    }

    private String resolveBearerToken(HttpServletRequest request) {
        String authorization = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (!StringUtils.hasText(authorization) || !authorization.startsWith("Bearer ")) {
            return null;
        }

        String token = authorization.substring(7).trim();
        return StringUtils.hasText(token) ? token : null;
    }
}
