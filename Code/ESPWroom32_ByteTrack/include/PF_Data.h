#ifndef __PF_DATA_H_
#define __PF_DATA_H_ 1

#include <Arduino.h>

#include <queue>

class PF_Point
{
private:
    ;

public:
    double tempX, tempY;
    double rawX, rawY;           // UART接收到的坐标
    double filteredX, filteredY; // raw*滤波后的坐标
    double ctrlX, ctrlY;         // 用于控制的坐标
    double lastX, lastY;         // 上一个坐标

    std::queue<double> queueCtrlX; // 控制队列
    std::queue<double> queueCtrlY; // 控制队列

    PF_Point(int param0)
    {
        tempX = tempY = 0.0f;
        rawX = rawY = 0.0f;
        filteredX = filteredY = 0.0f;
        ctrlX = ctrlY = 0.0f;
        lastX = lastY = 0.0f;
    }

    /**
     * @brief 简单等距线性插值
     *
     * @param start 插入起点
     * @param end 插入末尾
     * @param num 插入的点数
     * @param q 插入到该队列中
     */
    void linearInterpolation(double start, double end, unsigned int num, std::queue<double> &q)
    {
        // 清空队列，确保没有旧数据
        while (!q.empty())
        {
            q.pop();
        }

        // 错误退出
        if (num == 0)
        {
            return;
        }

        // 计算插值间隔
        double step = (end - start) / (num + 1);

        // 插入插值结果到队列
        for (unsigned int i = 1; i <= num+1; ++i)
        {
            double value = start + i * step;
            q.push(value);
        }
    }
};

class LowPassFilter
{
private:
    double alpha;     // 滤波系数
    double prevValue; // 上一个输出值
public:
    // 构造函数，初始化滤波系数，0 < alpha <= 1
    LowPassFilter(double alphaValue)
        : alpha(alphaValue), prevValue(0.0f)
    {
    }

    // 滤波函数，传入新值
    double filter(double newValue)
    {
        // 低通滤波公式：y[n] = (1 - alpha) * y[n-1] + alpha * x[n]
        prevValue = (1 - alpha) * prevValue + alpha * newValue;
        return prevValue;
    }

    // 重置滤波器状态
    void reset()
    {
        prevValue = 0.0f;
    }
};

#include <vector>
#include <algorithm>
class MedianFilter
{
private:
    std::vector<double> window; // 滤波窗口
    size_t windowSize;          // 窗口大小

public:
    // 构造函数，指定窗口大小
    MedianFilter(size_t size)
        : windowSize(size)
    {
    }

    // 滤波函数，传入新值
    double filter(double newValue)
    {
        // 添加新值到窗口
        window.push_back(newValue);
        if (window.size() > windowSize)
        {
            window.erase(window.begin()); // 窗口超出大小时移除最早的值
        }

        // 复制窗口并排序以求中值
        std::vector<double> sortedWindow = window;
        std::sort(sortedWindow.begin(), sortedWindow.end());

        // 返回中值（窗口大小为奇数则取中间值，为偶数则取平均值）
        size_t mid = sortedWindow.size() / 2;
        return (sortedWindow.size() % 2 == 0) ? (sortedWindow[mid - 1] + sortedWindow[mid]) / 2 : sortedWindow[mid];
    }

    // 重置滤波器状态
    void reset()
    {
        window.clear();
    }
};

#include <vector>
#include <numeric>
class MovingAverageFilter
{
private:
    std::vector<double> window; // 滤波窗口
    size_t windowSize;          // 窗口大小
    double sum;                 // 窗口内的值之和

public:
    // 构造函数，指定窗口大小
    MovingAverageFilter(size_t size)
        : windowSize(size), sum(0.0f)
    {
    }

    // 滤波函数，传入新值
    double filter(double newValue)
    {
        // 添加新值到窗口，并更新总和
        window.push_back(newValue);
        sum += newValue;

        // 如果窗口大小超过指定大小，移除最早的值并更新总和
        if (window.size() > windowSize)
        {
            sum -= window.front();
            window.erase(window.begin());
        }

        // 返回窗口内值的平均值
        return sum / window.size();
    }

    // 重置滤波器状态
    void reset()
    {
        window.clear();
        sum = 0.0f;
    }
};

#include <vector>
#include <cmath>
class GaussianWeightedFilter
{
private:
    std::vector<double> window;  // 滤波窗口
    size_t windowSize;           // 窗口大小
    std::vector<double> weights; // 高斯权重
    double sigma;                // 标准差

    // 计算高斯权重
    void calculateWeights()
    {
        weights.resize(windowSize);
        double sumWeights = 0.0f;

        for (size_t i = 0; i < windowSize; ++i)
        {
            double x = i - (windowSize - 1) / 2.0f; // 中心对齐
            weights[i] = exp(-0.5f * (x * x) / (sigma * sigma));
            sumWeights += weights[i];
        }

        // 归一化权重
        for (size_t i = 0; i < windowSize; ++i)
        {
            weights[i] /= sumWeights;
        }
    }

public:
    // 构造函数，指定窗口大小和标准差
    GaussianWeightedFilter(size_t size, double sigmaValue)
        : windowSize(size), sigma(sigmaValue)
    {
        calculateWeights();
    }

    // 滤波函数，传入新值
    double filter(double newValue)
    {
        // 添加新值到窗口
        window.push_back(newValue);
        if (window.size() > windowSize)
        {
            window.erase(window.begin()); // 移除最早的值
        }

        // 计算加权平均值
        double weightedSum = 0.0f;
        for (size_t i = 0; i < window.size(); ++i)
        {
            weightedSum += window[i] * weights[i];
        }

        return weightedSum;
    }

    // 重置滤波器状态
    void reset()
    {
        window.clear();
    }
};

#endif