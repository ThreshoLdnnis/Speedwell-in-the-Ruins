// 直接从文件浏览时使用。此对象与 sample-case.json 保持一致。
window.REFORM_CASE_FALLBACK = {
  "caseId": "ECHO-ISLE-001",
  "title": "回声岛 Echo Isle",
  "status": "概念案例 · 材料、数量与尺寸均为示例",
  "revision": "2026-11-29-echo-isle-1",
  "materials": [
    {
      "id": "MAT-P01",
      "name": "唱片机托盘",
      "category": "旧机件",
      "dimensions": "直径 285 mm（示例）",
      "massG": 560,
      "quantity": 1,
      "role": "保留原有的圆形轮廓与凹槽，成为回声岛的底座。",
      "risk": "回收后检查破口、毛刺和托盘平整度。",
      "provenance": "虚构示例"
    },
    {
      "id": "MAT-C01",
      "name": "旧摄像头镜头",
      "category": "光学旧件",
      "dimensions": "直径 62 mm（示例）",
      "massG": 78,
      "quantity": 1,
      "role": "保留辨识度很高的镜头圆窗，作为光环中央的视觉焦点。",
      "risk": "仅复用镜头外观，不保留采集或记录功能。检查玻璃破损和固定状态。",
      "provenance": "虚构示例"
    },
    {
      "id": "MAT-L01",
      "name": "回收灯带",
      "category": "照明旧件",
      "dimensions": "长度 650 mm（示例）",
      "massG": 42,
      "quantity": 1,
      "role": "沿弧形支架画出一圈柔光，勾勒旧镜头的轮廓。",
      "risk": "绝缘、发热和供电相容性需单独复核。",
      "provenance": "虚构示例"
    },
    {
      "id": "MAT-F01",
      "name": "旧连接件",
      "category": "紧固旧件",
      "dimensions": "混合旧支撑件与紧固件（示例）",
      "massG": 8,
      "quantity": 6,
      "role": "把光环、底座和模块做成可单独拆换的部分。",
      "risk": "按实物核对组成、规格和连接点，相同件数不能代替配合验证。",
      "provenance": "虚构示例"
    },
    {
      "id": "MAT-T01",
      "name": "毛绒玩具外套",
      "category": "旧织物",
      "dimensions": "可用片幅 250 × 180 mm（示例）",
      "massG": 32,
      "quantity": 1,
      "role": "声光款包覆音响外侧，静光款把它折成底座软边。",
      "risk": "面料需清洁，避开灯带发热位置，并留出音响开口。",
      "provenance": "虚构示例"
    },
    {
      "id": "MAT-S01",
      "name": "旧音响",
      "category": "声学旧件",
      "dimensions": "约 108 × 80 × 64 mm（示例）",
      "massG": 218,
      "quantity": 1,
      "role": "保留完整音响模块和出声网面，为声光款增加可选的声音层。",
      "risk": "实际可用性与电气状态待复核，毛绒罩不得遮住网面或散热口。",
      "provenance": "虚构示例"
    }
  ],
  "plans": [
    {
      "id": "PLAN-A",
      "name": "声光款",
      "description": "让旧镜头坐进光环，毛绒围住音响外侧，保留敞开的出声网面。",
      "requirements": {
        "MAT-P01": 1,
        "MAT-C01": 1,
        "MAT-L01": 1,
        "MAT-F01": 8,
        "MAT-T01": 1,
        "MAT-S01": 1
      },
      "steps": [
        "摊开旧物，核对原貌",
        "用唱片托盘定下轮廓",
        "把镜头放进光环",
        "让音响与毛绒入座",
        "查看接缝、开口与稳定性"
      ],
      "stepMaterials": [
        {},
        {
          "MAT-P01": 1,
          "MAT-F01": 4
        },
        {
          "MAT-C01": 1,
          "MAT-L01": 1,
          "MAT-F01": 2
        },
        {
          "MAT-T01": 1,
          "MAT-S01": 1,
          "MAT-F01": 2
        },
        {}
      ]
    },
    {
      "id": "PLAN-B",
      "name": "静光款",
      "description": "把音响留给下一次修复，毛绒挪到底座边；圆盘、镜头和灯带仍围成同一座小岛。",
      "requirements": {
        "MAT-P01": 1,
        "MAT-C01": 1,
        "MAT-L01": 1,
        "MAT-F01": 6,
        "MAT-T01": 1
      },
      "steps": [
        "摊开旧物，留出音响",
        "给唱片托盘加软边",
        "安置旧镜头",
        "沿支架勾出光环",
        "查看接缝、开口与稳定性"
      ],
      "stepMaterials": [
        {},
        {
          "MAT-P01": 1,
          "MAT-T01": 1,
          "MAT-F01": 2
        },
        {
          "MAT-C01": 1,
          "MAT-F01": 2
        },
        {
          "MAT-L01": 1,
          "MAT-F01": 2
        },
        {}
      ]
    }
  ],
  "calculation": "gap[id] = max(0, plan.requirements[id] - inventory[id]); feasible = all gaps equal zero",
  "environmentalNote": "档案记录计划使用的旧物、库存缺口与待核对项。实际复用量来自试制称重；减碳效果需要对照情景、制作能耗与使用数据。"
};
