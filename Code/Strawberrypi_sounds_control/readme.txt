# 项目介绍
实时目标声音检测

# 版本内容更新
写于 2025-03-23 

# 使用说明
source py311/bin/activate
cd py311/10kinds
sudo python audio_record.py

# 目录结构描述
│  continuous_20250418_192357.wav		#持续录制音频结果文件
│  high.py		#模拟输出高电平文件
│  low.py		#模拟输出低电平文件
│  output.wav	#录制检测中间保存音频文件
│  system_controller.py	#整体模块控制程序文件
│
└─animal_sound_tflite_models	#声音识别模型文件tflite格式
        animal_sound_float16.tflite
        animal_sound_float32.tflite
        animal_sound_int8.tflite