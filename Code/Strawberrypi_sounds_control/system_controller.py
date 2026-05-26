import sys
sys.path.append('/home/pi/py311/lib/python3.11/site-packages')
import pyaudio
import wave
import os
import threading
from threading import Lock, Event
import time
import tensorflow as tf
import numpy as np
from datetime import datetime
import torch
import torchaudio
import RPi.GPIO as GPIO

# 配置音频参数
CHUNK = 512
FORMAT = pyaudio.paInt16
CHANNELS = 1
RATE = 44100
RECORD_SECONDS = 2
WAVE_OUTPUT_FILENAME = "./output.wav"

p = pyaudio.PyAudio()
file_lock = Lock()
pause_lock = Lock()
audio_lock = Lock()

stop_flag = False
pause_detection = Event()
pause_recording = Event()

GPIO.setmode(GPIO.BCM)
GPIO.setup(18, GPIO.OUT)
GPIO.setup(27, GPIO.IN, pull_up_down=GPIO.PUD_DOWN)  # 添加下拉电阻

def preprocess_audio(audio_path, target_sample_rate=44100, segment_length=2):
    """预处理音频（与原代码保持一致）"""
    try:
        waveform, sample_rate = torchaudio.load(audio_path)
        if sample_rate != target_sample_rate:
            resampler = torchaudio.transforms.Resample(
                orig_freq=sample_rate, 
                new_freq=target_sample_rate
            )
            waveform = resampler(waveform)

        target_samples = target_sample_rate * segment_length
        if waveform.shape[1] > target_samples:
            start = (waveform.shape[1] - target_samples) // 2
            waveform = waveform[:, start:start + target_samples]
        else:
            padding = target_samples - waveform.shape[1]
            waveform = torch.nn.functional.pad(waveform, (0, padding))

        mel_spectrogram = torchaudio.transforms.MelSpectrogram(
            sample_rate=target_sample_rate,
            n_fft=2048,
            win_length=1024,
            hop_length=512,
            n_mels=224
        )
        spec = mel_spectrogram(waveform)
        spec = torchaudio.transforms.AmplitudeToDB()(spec)

        spec = (spec - spec.mean()) / spec.std()
        spec = spec.repeat(3, 1, 1)
        spec = torch.nn.functional.interpolate(spec.unsqueeze(0), size=(224, 224), mode='bilinear').squeeze(0)

        return spec.numpy().astype(np.float32)
    
    except Exception as e:
        print(f"❌ 音频处理失败: {str(e)}")
        return None

def recognize_audio(tflite_path, audio_path):
    """识别音频（增加GPIO控制）"""
    interpreter = tf.lite.Interpreter(tflite_path)
    interpreter.allocate_tensors()

    input_details = interpreter.get_input_details()
    output_details = interpreter.get_output_details()

    input_data = preprocess_audio(audio_path)
    if input_data is None:
        return

    input_data = np.expand_dims(input_data, axis=0)

    start_time = datetime.now()
    interpreter.set_tensor(input_details[0]['index'], input_data)
    interpreter.invoke()
    output_data = interpreter.get_tensor(output_details[0]['index'])
    elapsed_time = (datetime.now() - start_time).total_seconds()

    class_idx = np.argmax(output_data[0])
    confidence = output_data[0][class_idx]
    
    return class_idx

    # 打印识别结果（修正return位置）
    print(f"\n📌 识别结果:")
    print(f"输入文件: {audio_path}")
    print(f"预测类别: {class_idx}")
    print(f"置信度: {confidence:.4f}")
    print(f"推理时间: {elapsed_time:.4f}秒")

def detect():
    global stop_flag
    AUDIO_PATH = "./output.wav"
    MODEL_PATH = "./animal_sound_tflite_models/animal_sound_float16.tflite"

    while not stop_flag:
        if not pause_detection.is_set():  # 修改为事件检测
            with file_lock:
                if os.path.exists(AUDIO_PATH):
                    try:
                        class_idx = recognize_audio(MODEL_PATH, AUDIO_PATH)
                        if class_idx == 0:
                            GPIO.output(18, GPIO.HIGH)
                            time.sleep(0.1)
                            GPIO.output(18, GPIO.LOW)
                            print("检测到猫叫！GPIO18已触发")
                        # os.remove(AUDIO_PATH)
                    except Exception as e:
                        print(f"识别错误: {e}")
            time.sleep(1)
        else:
            time.sleep(0.1)

def monitor():
    global stop_flag
    while not stop_flag:
        if not pause_recording.is_set():  # 修改为事件检测
            try:
                with audio_lock:
                    stream = p.open(
                        format=FORMAT,
                        channels=CHANNELS,
                        rate=RATE,
                        input=True,
                        frames_per_buffer=CHUNK
                    )
                    frames = []
                    for _ in range(0, int(RATE / CHUNK * RECORD_SECONDS)):
                        data = stream.read(CHUNK)
                        frames.append(data)
                    stream.stop_stream()
                    stream.close()

                with file_lock:
                    with wave.open(WAVE_OUTPUT_FILENAME, 'wb') as wf:
                        wf.setnchannels(CHANNELS)
                        wf.setsampwidth(p.get_sample_size(FORMAT))
                        wf.setframerate(RATE)
                        wf.writeframes(b''.join(frames))
                print("✅ 常规录音完成")
            except Exception as e:
                print(f"录音错误: {e}")
        else:
            time.sleep(0.1)

def continuous_recording():
    global pause_detection, pause_recording
    print("● 开始持续录音...")
    
    try:
        frames = []
        with audio_lock:
            stream = p.open(
                format=FORMAT,
                channels=CHANNELS,
                rate=RATE,
                input=True,
                frames_per_buffer=CHUNK
            )
        
        # 持续录音直到GPIO变低
        while GPIO.input(27) == GPIO.HIGH and not stop_flag:
            data = stream.read(CHUNK)
            frames.append(data)
        
        # 添加防抖处理
        low_count = 0
        while low_count < 5 and not stop_flag:  # 连续检测5次低电平
            if GPIO.input(27) == GPIO.LOW:
                low_count += 1
            else:
                low_count = 0
            time.sleep(0.01)
        
    except Exception as e:
        print(f"持续录音错误: {e}")
    finally:
        stream.stop_stream()
        stream.close()
        print("! 持续录音停止")
        
        # 立即保存录音
        if frames:
            filename = datetime.now().strftime("continuous_%Y%m%d_%H%M%S.wav")
            with wave.open(filename, 'wb') as wf:
                wf.setnchannels(CHANNELS)
                wf.setsampwidth(p.get_sample_size(FORMAT))
                wf.setframerate(RATE)
                wf.writeframes(b''.join(frames))
            print(f"▶ 持续录音已保存：{filename}")
        
        # 恢复检测模式
        pause_detection.clear()
        pause_recording.clear()
        print("恢复常规检测模式")

def gpio_monitor():
    global pause_detection, pause_recording
    last_state = GPIO.LOW
    
    while not stop_flag:
        current_state = GPIO.input(27)
        if current_state != last_state:
            if current_state == GPIO.HIGH:
                print("\n🚩 检测到GPIO上升沿，启动持续录音")
                pause_detection.set()
                pause_recording.set()
                continuous_recording()
            last_state = current_state
        time.sleep(0.01)

if __name__ == "__main__":
    try:
        GPIO.cleanup()
        GPIO.setmode(GPIO.BCM)
        GPIO.setup(18, GPIO.OUT)
        GPIO.setup(27, GPIO.IN, pull_up_down=GPIO.PUD_DOWN)
        
        threads = [
            threading.Thread(target=monitor),
            threading.Thread(target=detect),
            threading.Thread(target=gpio_monitor)
        ]
        
        for t in threads:
            t.daemon = True
            t.start()
        
        while True:
            time.sleep(1)
    except KeyboardInterrupt:
        stop_flag = True
        print("\n主线程退出")
    finally:
        GPIO.cleanup()
        p.terminate()
        for t in threads:
            t.join()
        print("所有线程已终止")
