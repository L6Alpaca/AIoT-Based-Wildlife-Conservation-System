# 视听模态融合的AIoT野生动物守护者

> 基于AIoT技术的野生动物智能监测保护系统，融合音频与视频模态，实现野生动物的实时监测、识别与保护。

---

## 🌟 项目简介

本项目是一个创新的野生动物监测保护系统，通过**视听模态融合**技术，结合**AIoT物联网架构**，实现对野生动物的智能化监测与保护。系统集成了声音识别、视频追踪、智能驱离等核心功能，为野生动物保护提供全方位的技术支持。

---

## �️ 项目结构

```
├── Code/
│   ├── ESPWroom32_ByteTrack/    # ESP32硬件控制模块
│   ├── Mini Program/            # 微信小程序前端
│   ├── MoblieNet/               # MobileNet声音识别模型
│   ├── Strawberrypi_sounds_control/  # 树莓派声音控制
│   └── Web/                     # Web后端管理系统
├── .gitattributes
├── .gitignore
└── README.md
```

---

## 🚀 核心功能

### 🔊 声音识别模块
- 基于MobileNetV2的野生动物声音分类
- 支持多种野生动物叫声识别
- 实时音频监测与预警

### 🎥 视频追踪模块
- ByteTrack目标追踪算法
- 实时视频流分析
- 野生动物行为监测

### 🤖 智能驱离系统
- 基于声音的非侵入式驱离
- 定向声波发射
- 保护区域入侵预警

### 📱 移动端监控
- 微信小程序实时监控
- 设备状态管理
- 告警消息推送

---

## 🛠️ 技术栈

| 模块 | 技术 | 框架/工具 |
|------|------|-----------|
| 硬件控制 | C++ | ESP-IDF, PlatformIO |
| 前端小程序 | JavaScript | 微信小程序, Vant Weapp |
| 声音识别 | Python | PyTorch, MobileNetV2 |
| 后端服务 | PHP | JTBC Framework |
| 声音控制 | Python | Raspberry Pi |
| 通信协议 | MQTT | EMQX |

---

## 📦 模块说明

### 1. ESPWroom32_ByteTrack
ESP32主控模块，负责：
- 传感器数据采集
- 舵机云台控制
- MQTT通信
- OLED显示
- 语音播报

### 2. Mini Program
微信小程序，提供：
- 实时设备监控
- 保护区管理
- 告警消息通知
- 用户登录与权限

### 3. MobileNet
声音识别模型：
- 基于MobileNetV2的音频分类
- 模型量化与部署
- ONNX/TensorFlow Lite转换

### 4. Strawberrypi_sounds_control
树莓派声音控制：
- 音频播放控制
- 声波驱离执行
- 声音强度调节

### 5. Web
后端管理平台：
- 设备管理
- 数据统计
- 用户管理
- 系统配置

---

## 🔧 快速开始

### 硬件环境
- ESP32-WROOM-32 开发板
- Raspberry Pi 4B
- 麦克风阵列
- 扬声器模块
- 舵机云台
- OLED显示屏

### 软件环境
- Python 3.8+
- Node.js 14+
- PHP 7.4+
- MySQL 5.7+

### 部署步骤

1. **克隆项目**
```bash
git clone https://github.com/your-org/wildlife-monitor.git
cd wildlife-monitor
```

2. **配置硬件模块**
```bash
cd Code/ESPWroom32_ByteTrack
# 使用PlatformIO编译上传
```

3. **部署小程序**
```bash
cd Code/Mini\ Program
npm install
# 使用微信开发者工具导入项目
```

4. **运行声音识别服务**
```bash
cd Code/MoblieNet
pip install -r requirements.txt
python train_mobilenet_v2.py
```

5. **启动Web服务**
```bash
cd Code/Web
# 配置数据库连接
# 启动PHP服务器
```

---

## 📊 架构设计

```
┌─────────────────────────────────────────────────────────────┐
│                     微信小程序前端                           │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Web后端服务                             │
│                    (JTBC Framework)                         │
└─────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼───────────────────┐
          ▼                   ▼                   ▼
┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐
│   ESP32设备节点    │ │   树莓派声音控制   │ │   MobileNet服务   │
│  (传感器/云台/通信)│ │   (音频驱离系统)    │ │  (声音识别引擎)   │
└───────────────────┘ └───────────────────┘ └───────────────────┘
```

---

## 🤝 贡献指南

欢迎贡献代码！请遵循以下流程：

1. Fork 本仓库
2. 创建功能分支 `git checkout -b feature/xxx`
3. 提交修改 `git commit -m 'Add xxx feature'`
4. 推送到分支 `git push origin feature/xxx`
5. 提交 Pull Request

---

## 📄 许可证

本项目采用 MIT 许可证，详见 `LICENSE` 文件。

---

## 📞 联系方式

如有问题或建议，欢迎提交 Issue 或邮件联系：

- 项目地址：[https://github.com/your-org/wildlife-monitor](https://github.com/your-org/wildlife-monitor)
- 邮箱：contact@wildlife-monitor.io

---

*保护野生动物，守护自然家园 🌿*
