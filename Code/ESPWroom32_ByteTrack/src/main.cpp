#include <Arduino.h>

#include "PF_Button.h"
PF_Button sw1(36, HIGH);
PF_Button sw2(39, HIGH);
PF_Button sw3(34, HIGH);
PF_Button sw4(35, HIGH);

#include "PF_LED.h"
PF_LED LED_Red(21, PF_LED_TYPE_COMMON_CATHODE);
PF_LED LED_Blue(2, PF_LED_TYPE_COMMON_CATHODE);
PF_LED LED_Green(4, PF_LED_TYPE_COMMON_CATHODE);

#include "PF_Servo.h"
PF_Servo x_servo(22, 8.0);
PF_Servo y_servo(23, 0.0, -60.0, 20.0);

#include "PF_OLED.h"
Adafruit_SSD1306 oled(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire1, -1);
// void OLED_Loop();

//#include "PF_MPU6050.h"
// MPU6050 mpu6050(Wire);

#include "PF_Data.h"
PF_Point aim(0);

#include "PF_PID.h"
PF_IncPID x_incPID(0.0002f, 0.0400f, 0.0000f);
PF_IncPID y_incPID(0.0002f, 0.0200f, 0.0000f);
double uart0_kp = 0.00, uart0_ki = 0.05, uart0_kd = 0.02;
void Uart0_Debug();

#include "PF_Wireless.h"
void MQTT_Call_Back(char *topic, byte *payload, unsigned int length);

#include "PF_UART.h"
void Uart0_Debug();
static void IRAM_ATTR uart2_event_task(void *pvParameters);

#include "PF_Timer.h"
hw_timer_t *htimer_0 = NULL;
void HTimer_0_interrupt();

#include"PF_Voice.h"

void OLED_Loop()
{
	oled.clearDisplay();
	oled.setCursor(0, 0);
	// ...

	oled.printf("raw|x:%03.0f |y:%03.0f\n", aim.rawX, aim.rawY);
	oled.printf("fl*|x:%03.2f |y:%03.2f\n", aim.filteredX, aim.filteredY);
	oled.printf("ct*|x:%03.2f |y:%03.2f\n", aim.ctrlX, aim.ctrlY);

	oled.printf("PID|kp : %03.4f\n   |ki : %03.4f\n   |kd : %03.4f\n   |Out: %03.4f\n",
				x_incPID.kp, x_incPID.ki, x_incPID.kd, x_incPID.output);
	// oled.printf("PID|kp : %03.4f\n   |ki : %03.4f\n   |kd : %03.4f\n   |Out: %03.4f\n",
	// 			y_incPID.kp, y_incPID.ki, y_incPID.kd, y_incPID.output);

	oled.printf("sr*|x:%03d |y:%03d\n", x_servo.logic_set_angle, y_servo.logic_set_angle);
	// ...
	oled.display();
}

/**
 * @brief UART0 调试函数
 *      包头：'#'
 *      包尾：'\n'
 *
 */
void Uart0_Debug()
{
	static char inputBuffer[100]; // 用于存储输入数据
	static int index = 0;		  // 输入缓冲区的索引

	// 检查串口是否有可用数据
	while (Serial.available())
	{
		char c = Serial.read(); // 读取字符

		// 检查是否为换行符
		if (c == '\n')
		{
			inputBuffer[index] = '\0'; // 结束字符串
			index = 0;				   // 重置索引

			// 解析 Kp, Ki, Kd 值
			float buf_Kp, buf_Ki, buf_Kd;
			if (sscanf(inputBuffer, "#Kp=%f", &buf_Kp) == 1)
			{
				uart0_kp = buf_Kp;
			}
			else if (sscanf(inputBuffer, "#Ki=%f", &buf_Ki) == 1)
			{
				uart0_ki = buf_Ki;
			}
			else if (sscanf(inputBuffer, "#Kd=%f", &buf_Kd) == 1)
			{
				uart0_kd = buf_Kd;
			}
			else
			{
				Serial.println("解析失败");
			}
		}
		else
		{
			// 存储字符到缓冲区
			if (index < sizeof(inputBuffer) - 1)
			{
				inputBuffer[index++] = c;
			}
		}
	}
}


/**
 * @brief 硬件定时器0中断函数
 *
 */
void IRAM_ATTR HTimer_0_interrupt()
{
	x_incPID.ki = uart0_ki;
	x_incPID.kp = uart0_kp;
	x_incPID.kd = uart0_kd;
	if (aim.queueCtrlX.empty() == false)
	{
		// 获取控制误差
		aim.ctrlX = aim.queueCtrlX.front();

		// 变I调节
		//if (fabs(aim.ctrlX) < 20)
		//{
		//	x_incPID.ki = 0.0400f;
		//}
		//else
		//{
		//	x_incPID.ki = 0.0440f;
		//}

		// 计算PID
		x_servo.logic_set_angle += positionx_to_angle(x_incPID.compute(0,aim.ctrlX));
		x_servo.update();

		aim.queueCtrlX.pop();
		
	}
	else
	{
		if(no_object_time>0)no_object_time--;
		else
		{
			object_flag= 0;
		}

	}

	y_incPID.ki = uart0_ki;
	y_incPID.kp = uart0_kp;
	y_incPID.kd = uart0_kd;
	if (aim.queueCtrlY.empty() == false)
	 {
	 	// 获取控制误差
	 	aim.ctrlY = aim.queueCtrlY.front();

	// 	// 变I调节
	// 	if (fabs(aim.ctrlY) < 10)
	// 	{
	// 		y_incPID.ki = 0.0200;
	// 	}
	// 	else
	// 	{
	// 		y_incPID.ki = 0.0244;
	// 	}

	 	// 计算PID
	 	y_servo.logic_set_angle += positiony_to_angle(-y_incPID.compute(0,aim.ctrlY));
	 	y_servo.update();

	 	aim.queueCtrlY.pop();
	  }

	
}

void seek_voice()
{
    if (digitalRead(voice_pin) && object_flag == 0) 
    {
        y_servo.logic_set_angle=0;
        y_servo.update();
        double ori_angle = x_servo.logic_set_angle;
        while ( x_servo.logic_set_angle<90 && object_flag == 0)//舵机顺时针旋转
        {
            x_servo.logic_set_angle += 10;
            x_servo.update();
            delay(100);
        }
        while ( x_servo.logic_set_angle>-90 && object_flag == 0)//舵机逆时针旋转
        {
            x_servo.logic_set_angle -= 10;
            x_servo.update();
            delay(100);
        }
        if(object_flag == 0)
        {
                while ( x_servo.logic_set_angle<ori_angle && object_flag == 0)//舵机旋转回原位置
            {
                x_servo.logic_set_angle += 10;
                x_servo.update();
                delay(100);
            }
        }
    }
}


void setup()
{
	// 串口
	Serial.begin(115200);
	UART2_Init();

	// 硬件定时器0
	HTimer0_Init();

	// OLED
	OELD_Init();

	pinMode(voice_pin, INPUT_PULLDOWN);

	// Network
	// oled.println("Connecting Network...");
	// oled.display();
	// WiFi_Connect();
	// MQTT_Connect();
	// oled.println("Connection Successful\n");
	// oled.display();

	// // MPU6050
	// oled.println("MPU6050 Init...");
	// oled.display();
	// // MPU6050_Init();
	// oled.println("Mpu6050 Init Over\n");
	// oled.display();

	// printTypeMinMax();
}

void loop()
{
	// OLED
	// OLED_Loop();

	// UART0
	seek_voice();
	Uart0_Debug();
	// Serial.printf("pid:%.4f,%.4f,%.4f,%f\n",
	// 			  uart0_kp, uart0_ki, uart0_kd,positiony_to_angle(-y_incPID.compute(aim.ctrlY,0)));
	// Serial.printf("error:%.2f,%.2f\n",aim.ctrlX,aim.ctrlY);
	// Serial.printf("logic_set_angle:%.2f,%.2f\n",x_servo.logic_set_angle,y_servo.logic_set_angle);
	delay(100);

	 //Serial.printf("%.2f,%.2f,%.2f,%.2f,%d\n",aim.ctrlX,aim.ctrlY,x_servo.logic_set_angle,y_servo.logic_set_angle,digitalRead(voice_pin));


	// MQTT
	// MQTT_Loop();

	// MPU6050
	// mpu6050.update();
	// MPU6050_Print();

	// 按键
	// if (sw1.isPressed())
	// {
	// }
	// // if (sw2.isPressed())
	// // {
	// // }
	// if (sw3.isPressed())
	// {
	// }
	// if (sw4.isPressed())
	// {
	// }
}
