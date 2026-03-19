package com.zzy.synlog.modules.system.controller;

import com.zzy.synlog.common.api.ApiResponse;
import com.zzy.synlog.modules.system.dto.UserManualResponse;
import com.zzy.synlog.modules.system.service.ManualApplicationService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/system/manual")
public class ManualController {

    private final ManualApplicationService manualApplicationService;

    public ManualController(ManualApplicationService manualApplicationService) {
        this.manualApplicationService = manualApplicationService;
    }

    @GetMapping("/current")
    public ApiResponse<UserManualResponse> getCurrentManual() {
        return ApiResponse.success(manualApplicationService.getCurrentManual());
    }
}
