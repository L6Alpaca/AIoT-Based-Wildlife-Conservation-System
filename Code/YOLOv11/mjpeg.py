'''
香橙派首先需要打开<Port>以避开防火墙的保护 (Port使用5000为例) 
输入命令：
    sudo ufw allow <Port>
    sudo ufw allow 5000

其他设备通过下面的方式（例如浏览器）访问：
    http://<IP>:<Port>/video_feed
    http://192.168.151.174:5000/video_feed
'''

from flask import Flask, Response
import cv2

app = Flask(__name__)

def generate_frames():
    # 打开摄像头（设备号通常为0，具体取决于系统）
    cap = cv2.VideoCapture(0)
    while True:
        success, frame = cap.read()
        if not success:
            break
        else:
            # 将帧转换为JPEG格式
            ret, buffer = cv2.imencode('.jpg', frame)
            frame_bytes = buffer.tobytes()
            # 生成多部分响应格式
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

@app.route('/video_feed')
def video_feed():
    # 返回MJPEG流响应
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=False) #监听所有网络接口
