package com.zzy.synlog.modules.system.service;

import com.zzy.synlog.modules.system.dto.LoginRequest;
import com.zzy.synlog.modules.system.dto.LoginResponse;

public interface AuthApplicationService {

    LoginResponse login(LoginRequest request);

    void logout(String token);

    LoginResponse currentSession(String token);
}
