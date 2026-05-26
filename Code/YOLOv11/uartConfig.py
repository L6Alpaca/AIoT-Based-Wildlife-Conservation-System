"""
串口-对象封装
"""

import serial
from serial import SerialException
import time

class SerialPortTester:
    def __init__(self, port, baudrate):
        self.port = port
        self.baudrate = baudrate
        self.ser = None

    def open_serial_port(self):
        try:
            # 尝试打开串口
            self.ser = serial.Serial(
                # 默认配置：
                # 有效位8
                # 校验位0
                # 停止位1
                # 读超时1s
                port=self.port,
                baudrate=self.baudrate,
                bytesize=serial.EIGHTBITS,
                parity=serial.PARITY_NONE,
                stopbits=serial.STOPBITS_ONE,
                timeout=1
            )

            # 检查串口是否真正打开
            if not self.ser.is_open:
                raise SerialException(f"Failed to open port {self.port}")
            else:
                print(f"Connected to {self.port} at {self.baudrate} baud")

        except SerialException as e:
            print(f"Serial connection error: {str(e)}")
        except Exception as e:
            print(f"Unexpected error: {str(e)}")

    def close_serial_port(self):
        if self.ser and self.ser.is_open:
            self.ser.close()
            print("Port closed")

    def send_message(self, message):
        try:
            print(f"Sending: {message.decode().strip()}")
            self.ser.write(message)
            self.ser.flush()  # 确保数据发送完成
        except SerialException as e:
            print(f"Write error: {str(e)}")
            raise

    def read_response(self):
        try:
            while True:
                response = self.ser.read_all()
                if response:
                    print(f"Received: {response.decode()}")
        except SerialException as e:
            print(f"Read error: {str(e)}")
            raise

    def init(self, test_message=b"UART Demo\r\n"):
        try:
            self.open_serial_port()
            self.send_message(test_message)
        except Exception as e:
            print(f"Error during serial port test: {str(e)}")

    def test_serial_port(self, test_message=b"UART Demo\r\n"):
        try:
            self.open_serial_port()
            self.send_message(test_message)
            self.read_response()
        except Exception as e:
            print(f"Error during serial port test: {str(e)}")
        finally:
            self.close_serial_port()

if __name__ == "__main__":
    # 配置参数
    PORT = "/dev/ttyS2"
    BAUD_RATE = 115200

    # 创建串口测试对象并运行测试
    tester = SerialPortTester(PORT, BAUD_RATE)

    tester.test_serial_port()