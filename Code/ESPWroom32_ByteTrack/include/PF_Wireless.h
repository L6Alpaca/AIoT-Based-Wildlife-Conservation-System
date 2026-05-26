#ifndef __PF_WIRELESS_H_
#define __PF_WIRELESS_H_ 1

#include <Arduino.h>

#include "PF_LED.h"
extern PF_LED LED_Red;
extern PF_LED LED_Blue;
extern PF_LED LED_Green;

#include "WiFi.h"
extern void WiFi_Connect(); // 连接WiFi函数

#include "PF_Servo.h"
extern PF_Servo x_servo;
extern PF_Servo y_servo;

#include "PubSubClient.h"
#include "ArduinoJson.h"
extern void MQTT_Connect();                                                  // 连接MQTT函数
extern void MQTT_Call_Back(char *topic, byte *payload, unsigned int length); // MQTT回调函数
extern void MQTT_Loop();                                                     // MQTT循环函数

#endif