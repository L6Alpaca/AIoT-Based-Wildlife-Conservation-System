#ifndef __PF_OLED_H_
#define __PF_OLED_H_ 1

// using SSD1306

#include <Arduino.h>

#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_SDA 32
#define OLED_SCL 33
extern Adafruit_SSD1306 oled;

extern void OELD_Init(); // OLED初始化
extern void OLED_Loop(); // OLED循环

/**
 * @brief OLED初始化
 *
 */
void OELD_Init()
{
    Wire1.begin(OLED_SDA, OLED_SCL); // SDA = GPIO 32, SCL = GPIO 33
    if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C))
    { // OLED 地址为 0x3C
        Serial.println(F("SSD1306 allocation failed"));
        for (;;)
            ;
    }

    // Hello Information
    oled.clearDisplay();
    oled.setTextColor(SSD1306_WHITE);
    oled.setTextSize(1);
    oled.setCursor(0, 0);
}

/**
 * @brief OLED循环
 *
 */
// void OLED_Loop()
// {
//     oled.clearDisplay();
//     oled.setCursor(0, 0);
//     // ...
//     oled.println("Hello");
//     // ...
//     oled.display();
// }

#endif