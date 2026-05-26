#ifndef __PF_MPU6050_H_
#define __PF_MPU6050_H_ 1

#include <MPU6050_tockn.h>
#include <Wire.h>
#define MPU6050_SDA 18
#define MPU6050_SCL 19
extern MPU6050 mpu6050;

extern void MPU6050_Init();  // MPU6050初始化
extern void MPU6050_Print(); // MPU6050数据打印

/**
 * @brief MPU6050初始化
 *
 */
void MPU6050_Init()
{
    Wire.begin(MPU6050_SDA, MPU6050_SCL);
    mpu6050.begin();
    mpu6050.calcGyroOffsets(true);
}

/**
 * @brief MPU6050数据打印
 *
 */
void MPU6050_Print()
{
    Serial.printf("%.2f,%.2f,%.2f,%.2f,%.2f,%.2f\n",
                  mpu6050.getAngleX(), mpu6050.getAngleY(), mpu6050.getAngleZ(),
                  mpu6050.getGyroAngleX(), mpu6050.getGyroAngleY(), mpu6050.getGyroAngleZ());
}

#endif