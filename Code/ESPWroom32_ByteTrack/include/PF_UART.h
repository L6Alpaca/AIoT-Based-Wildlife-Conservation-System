#ifndef __PF_UART_H_
#define __PF_UART_H_ 1

#include <Arduino.h>

#include "driver/uart.h"
#include "freertos/queue.h"

#include "PF_LED.h"
extern PF_LED LED_Red;
extern PF_LED LED_Blue;
extern PF_LED LED_Green;

#include "PF_Servo.h"
extern PF_Servo x_servo;
extern PF_Servo y_servo;

#include "PF_Data.h"
extern PF_Point aim;

#include "PF_PID.h"
extern PF_IncPID x_incPID;
extern PF_IncPID y_incPID;

extern int no_object_time;

extern void UART2_Init();                                   // UART2初始化
static void IRAM_ATTR uart2_event_task(void *pvParameters); // UART2事件函数

#endif