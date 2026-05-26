#ifndef __PF_LED_H_
#define __PF_LED_H_ 1

#include <Arduino.h>

#define PF_LED_TYPE_COMMON_CATHODE 1 // 共阴
#define PF_LED_TYPE_COMMON_ANODE 0   // 共阳

class PF_LED
{
private:
    int _pin;              // 引脚
    bool _isCommonCathode; // 是否共阴

public:
    // 构造函数，初始化LED引脚、连接方式
    PF_LED(int pin, bool isCommonCathode)
        : _pin(pin), _isCommonCathode(isCommonCathode)
    {
        pinMode(pin, OUTPUT);

        if (_isCommonCathode == PF_LED_TYPE_COMMON_CATHODE)
        {
            digitalWrite(_pin, LOW);
        }
    }

    // 点亮LED
    void Turn_On()
    {
        if (_isCommonCathode == PF_LED_TYPE_COMMON_CATHODE)
        {
            digitalWrite(_pin, HIGH);
        }
        else
        {
            digitalWrite(_pin, LOW);
        }
    }

    // 熄灭LED
    void Turn_Off()
    {
        if (_isCommonCathode == PF_LED_TYPE_COMMON_CATHODE)
        {
            digitalWrite(_pin, LOW);
        }
        else
        {
            digitalWrite(_pin, HIGH);
        }
    }

    // 翻转LED
    void Turn_Over()
    {
        digitalWrite(_pin, !digitalRead(_pin));
    }
};

#endif