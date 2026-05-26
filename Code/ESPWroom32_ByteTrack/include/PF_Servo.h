#ifndef __PF_SERVO_H_
#define __PF_SERVO_H_ 1

#include <Arduino.h>
#include <ESP32Servo.h>

extern float angle_per_pixel_h;
extern float angle_per_pixel_v;
double positionx_to_angle(double position);
double positiony_to_angle(double position);

class PF_Servo
{
private:
    int pin; // 伺服引脚

    // int correction_angle; // 修正角度

    // int logic_min_angle; // 逻辑最小角度
    // int logic_max_angle; // 逻辑最大角度

    int real_min_duty; // 实际最小角度
    int real_max_duty; // 实际最大角度

    int real_set_angle; // 实际赋值角度

    int freq;         // 频率
    Servo self_servo; // Servo对象

    double getRealSetAngle(double logic_angle)
    {
        return logic_angle + 90.0 + correction_angle;
    }

public:
    double logic_set_angle; // 逻辑赋值角度

    double correction_angle; // 修正角度

    double logic_min_angle; // 逻辑最小角度
    double logic_max_angle; // 逻辑最大角度

    // 构造函数，初始化伺服引脚和角度范围
    PF_Servo(int servo_pin,
        double servo_correction_angle = 0,
        double servo_logic_min_angle = -90, double servo_logic_max_angle = 90,
        int servo_real_min_duty = 500, int servo_real_max_duty = 2400,
        double servo_freq = 50)
    {
        pin = servo_pin;

        correction_angle = servo_correction_angle;

        freq = servo_freq;

        logic_min_angle = servo_logic_min_angle;
        logic_max_angle = servo_logic_max_angle;

        real_min_duty = servo_real_min_duty;
        real_max_duty = servo_real_max_duty;

        logic_set_angle = 0;
        real_set_angle = getRealSetAngle(logic_set_angle);

        self_servo.setPeriodHertz(freq);
        self_servo.attach(pin, real_min_duty, real_max_duty);
        self_servo.write(real_set_angle);
    }

    void setAngle()
    {
        if (logic_set_angle > logic_max_angle)
        {
            logic_set_angle = logic_max_angle;
        }
        else if (logic_set_angle < logic_min_angle)
        {
            logic_set_angle = logic_min_angle;
        }
        else
        {
            ;
        }
        real_set_angle = getRealSetAngle(logic_set_angle);
        self_servo.write(real_set_angle);
    }

    void update()
    {
        setAngle();
    }
};

#endif