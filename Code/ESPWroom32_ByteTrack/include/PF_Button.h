#ifndef __PF_BUTTON_H_
#define __PF_BUTTON_H_ 1

#include <Arduino.h>

class PF_Button
{
private:
    int pin;                        // 按键引脚
    int triggerLevel;               // 触发电平（HIGH 或 LOW）
    bool status;                    // 按键状态是否已改变
    unsigned long debounceTime;     // 消抖时间，单位：毫秒
    unsigned long lastDebounceTime; // 上次状态改变的时间

public:
    // 构造函数，初始化按键引脚、触发电平和消抖时间
    PF_Button(int buttonPin, int level, unsigned long debounce = 10)
    {
        pin = buttonPin;
        triggerLevel = level;
        debounceTime = debounce;
        status = false;
        lastDebounceTime = 0;
        pinMode(pin, INPUT); // 设置按键为输入模式
    }

    // 检查按键是否被触发
    bool isPressed()
    {
        // 按键消抖
        if (digitalRead(pin) == triggerLevel) // 根据触发电平检测按键
        {
            // 睡眠 10ms，如果依然为触发电平，说明抖动已消失。
            delay(10);
            if (digitalRead(pin) == triggerLevel)
            {
                while (digitalRead(pin) == triggerLevel)
                    ;
                return true;
            }
        }
        return false;
    }

    // // 检查按键是否被触发
    // bool isPressed()
    // {
    //     bool currentState = digitalRead(pin) == triggerLevel;

    //     if (currentState != status)
    //     {
    //         if (millis() - lastDebounceTime > debounceTime)
    //         {
    //             status = currentState;
    //             lastDebounceTime = millis();
    //             return status; // 返回当前状态
    //         }
    //     }
    //     else
    //     {
    //         lastDebounceTime = millis(); // 更新时间戳
    //     }
    //     return false;
    // }

    /* e.g.
    if (button.isPressed())
    {
        LED0.Turn_Over();
    }
    */
};

#endif
