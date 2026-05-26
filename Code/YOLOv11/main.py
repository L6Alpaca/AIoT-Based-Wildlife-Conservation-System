"""
2025-03-23 By PPF

conda activate AIOT-0
cd /home/orangepi/Desktop/AIOT-0/
python main.py

程序流程：
初始化：
(yolo11_uart_Config.py)串口初始化->
(rknnPool.py)线程池初始化->
(yolo11_uart_Config.py)->模型初始化->
(main.py)摄像头初始化->...
主循环：
(main.py)采集图像->线程池（预处理->推流->后处理->串口发送->画框）->显示图像
"""

import cv2
from rknnPool import rknnPoolExecutor
from yolo11_uart_Config import modelExecute

# 模型路径
modelPath = "./model_files/DTL0322_fp.rknn" 
# 线程数
TPEs = 6 

# 串口使用实例
# from uartConfig import SerialPortTester
# uart_2 =SerialPortTester("/dev/ttyS2", 115200)
# try:
#     uart_2.open_serial_port()
#     uart_2.send_message(b"ttyS2 connect\r\n")
# except Exception as e:
#     print(f"Unexpected error: {str(e)}")
#     exit(-1)
# >>> 此工程不保证UART的关闭，依靠程序的停止自动释放串口资源

def main():
    try:
        # 线程池初始化
        pool = rknnPoolExecutor(
            RKNN_Model_Path=modelPath,
            TPEs=TPEs,
            func=modelExecute)

        # 摄像头初始化
        cap = cv2.VideoCapture(0)
        cap.set(cv2.CAP_PROP_FRAME_WIDTH,640)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT,480)
        cap.set(cv2.CAP_PROP_FPS,30)
        if (cap.isOpened()):
            for i in range(TPEs + 1):
                ret, frame = cap.read() # 每个线程初始化一张图片
                if not ret:
                    cap.release()
                    del pool
                    exit(-1)
                pool.put(frame)

        # 帧数计算
        # import time
        # frames, loopTime, initTime = 0, time.time(), time.time() 
        # 帧数计算

        # 主循环
        while (cap.isOpened()):

            #get img
            ret, img = cap.read()
            if not ret:
                break
            # img resize in yolo11Config.py

            # push raw img into Thread Pool
            pool.put(img)
            # modelProcess in Thread Pool
            # pull processed img from Thread Pool
            img= pool.get()

            # 帧数计算
            # frames += 1
            # if frames % 30 == 0:
            #     print(f"30 frames average - frame rate:\t{30 / (time.time() - loopTime)}")
            #     loopTime = time.time()
            # 帧数计算

            cv2.imshow('Result', img)
            
            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

        # 帧数计算       
        # print("Overall Average Frame Rate\t", frames / (time.time() - initTime))
        # 帧数计算
    
    finally:
        cap.release()
        cv2.destroyAllWindows()
        pool.release()

        print("Release Over")

if __name__ == "__main__":
    main()
