使用 MobileNet 进行动物声音分类
本项目基于 PyTorch 和 MobileNetV3 实现动物声音分类，包含数据增强、交叉验证和性能追踪功能。

目录
1.项目概述
2.使用说明
3.核心特性
4.训练配置
5.性能追踪
6.环境依赖

1.项目概述
模型: MobileNetV3 Small（预训练）
数据集: ESC-50（自定义动物声音子集）
音频处理: 梅尔频谱图转换 + 数据增强
验证方式: 5 折交叉验证
优化策略: AdamW 优化器 + 余弦退火学习率调度

2.使用说明
数据集准备:
按类别组织音频文件：
plaintext
ESC-50_animal_sounds_Train/
├── 01cat/
├── 02chirping_birds/
├── 03cow/
└── ...

开始训练:
bash
python train_mobilenet_v2.py
关键参数配置:
修改数据集路径：
python
data_dir = r'/你的数据集路径/ESC-50_animal_sounds_Train'

3.核心特性
音频处理流程:
生成 224x224 梅尔频谱图
数据增强技术：
时间 / 频率掩蔽
随机增益调整
通道翻转
模型架构:
预训练 MobileNetV3 Small
定制化分类器（单通道转 3 通道输入）
训练策略:
5 折交叉验证
学习率预热（前 5 个 epoch）
混合精度训练

4.训练配置
参数	       值
批次大小	8（训练）/16（验证）
学习率	       1e-3
权重衰减	   1e-4
训练周期	    30
优化器	       AdamW
学习率调度	  余弦退火

5.性能追踪
SwanLab 集成:
python
swanlab.init(
    project="动物声音分类",
    experiment_name=f"第{fold+1}折",
    config={...}
)

6.环境依赖
- Python 3.8+
- PyTorch 2.0.0+
- Torchaudio 2.0.0+
- SwanLab 0.1.5
- CUDA 11.8 (推荐)


实时监控指标：
bash
swanlab dashboard