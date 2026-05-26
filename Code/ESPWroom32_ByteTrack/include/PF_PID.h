#ifndef __PF_PID_H_
#define __PF_PID_H_ 1

#include <Arduino.h>

class PF_IncPID
{
private:
    ;

public:
    double kp, ki, kd; // PID 系数

    double deadZoneThreshold; // 死区阈值

    double integral;             // 积分项
    double integralMaxThreshold; // 最大积分值阈值

    double error;     // 当前误差
    double lastError; // 上一个误差
    double prevError; // 上两个误差

    double derivative;      // 微分项
    double lastDerivative;  // 上一个微分项
    double alphaDerivative; // 微分项一阶低通滤波系数

    double output;                    // 当前输出
    double lastOutput;                // 上一个输出值
    double alphaOutput;               // 输出一阶低通滤波系数
    double outputChangeRateThreshold; // 输出变化率最大阈值

    PF_IncPID(double KP, double KI, double KD)
    {
        kp = KP;
        ki = KI;
        kd = KD;

        // deadZoneThreshold = 0.0f;
        deadZoneThreshold = 5.0f;

        integral = 0.0f;
        integralMaxThreshold = std::numeric_limits<double>::max();

        error = lastError = prevError = 0.0f;

        derivative = lastDerivative = 0.0f;
        alphaDerivative = 1.0f;

        output = lastOutput = 0.0f;
        alphaOutput = 1.0f;
        // outputChangeRateThreshold = std::numeric_limits<double>::max();
        outputChangeRateThreshold = 16.0f;
    }

    // 变I调节(在中断中)
    // void VariableIntegralCoefficient(double error)
    // {
    // }

    double compute(double setpoint, double measured)
    {
        // 计算误差
        error = setpoint - measured;

        // 死区处理
        if (fabs(error) < deadZoneThreshold)
        {
            error = 0;
        }

        // 计算积分，抗积分饱和
        // if ((integral > 0) && (integral + error > integralMaxThreshold))
        // {
        //     integral = integralMaxThreshold;
        // }
        // else if ((integral < 0) && (integral + error < -integralMaxThreshold))
        // {
        //     integral = -integralMaxThreshold;
        // }
        // else
        {
            integral = error;
        }

        // 计算微分，不完全微分
        derivative = (error - 2 * lastError + prevError);
        // derivative = alphaDerivative * derivative + (1 - alphaDerivative) * lastDerivative;
        lastDerivative = derivative;

        // 计算输出
        output = kp * (error - lastError) + ki * integral + kd * derivative;

        // 输出变化率最大限幅
        if (output - lastOutput > outputChangeRateThreshold)
        {
            output = outputChangeRateThreshold;
        }
        lastOutput = output;

        prevError = lastError;
        lastError = error;

        return output;
    }
};

#endif
