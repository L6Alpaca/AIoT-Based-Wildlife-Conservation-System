#ifndef __PF_TIMER_H_
#define __PF_TIMER_H_ 1

#include <Arduino.h>
#include "PF_Servo.h"

#define H_TIMER0_INTERRUPT_TIME 20 * 1000 // 硬件定时器0周期中断时间, 单位us
extern hw_timer_t *htimer_0;

extern void HTimer0_Init();       // 硬件定时器0初始化
extern void HTimer_0_interrupt(); // 硬件定时器0中断函数

/**
 * @brief 硬件定时器0初始化
 *
 */
void HTimer0_Init()
{
    htimer_0 = timerBegin(0, 80, true);                       // 初始化定时器
    timerAttachInterrupt(htimer_0, HTimer_0_interrupt, true); // 配置定时器回调函数
    timerAlarmWrite(htimer_0, H_TIMER0_INTERRUPT_TIME, true); // 配置定时器中断时间
    timerAlarmEnable(htimer_0);                               // 启动定时器
    ESP32PWM::allocateTimer(0);                               // 分配硬件定时器
}

/**
 * @brief 硬件定时器0中断函数
 *
 */
// void HTimer_0_interrupt() // 硬件定时器0中断
// {
//     ;
// }

#endif