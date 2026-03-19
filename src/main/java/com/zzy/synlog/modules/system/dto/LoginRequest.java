package com.zzy.synlog.modules.system.dto;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Please enter the username") String username,
        @NotBlank(message = "Please enter the password") String password
) {
}
