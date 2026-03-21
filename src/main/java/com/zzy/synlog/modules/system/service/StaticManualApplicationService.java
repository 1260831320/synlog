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
                "0.3.0",
                "当前版本支持登录、库存台账查询维护、Excel 导入任务跟踪，以及资料中心入口。",
                "INLINE",
                "TEXT",
                """
                1. 登录进入工作台
                - 未登录访问库存台账、导入任务、资料中心时，系统会先跳转到登录页。
                - 测试环境可使用 demo.admin / toolbox 或 demo.viewer / toolbox 登录。
                - 登录成功后会返回目标页面，或进入首页。

                2. 库存台账
                - 支持按业务日期、出入库单位、设备名称和差价方向查询台账记录。
                - 支持新增、编辑单条记录，并在列表中查看当前页统计结果。

                3. Excel 导入任务
                - 上传 Excel 后会立即创建导入任务。
                - 任务会展示解析、校验、入库结果，以及成功失败行数和失败原因。

                4. 资料中心与手册
                - 使用手册用于说明当前系统的操作方式。
                - 资料中心用于集中查看制度文件、导入模板和操作指引。
                """.strip(),
                null,
                Instant.parse("2026-03-21T00:00:00Z")
        );
    }
}
