#include "PF_UART.h"
#include "PF_Voice.h"

#define BUF_SIZE (4096)           // 缓冲区大小
#define RD_BUF_SIZE (BUF_SIZE)    // 读缓冲区大小
static QueueHandle_t uart2_queue; // uart2队列

unsigned int uart2_rx_count = 0; // uart2接受累计
int box[4];                      // 图像坐标
int idx;                         // yolo索引
float p;                         // 概率
char label[20];                  // 名称
int no_object_time=150;

uart_config_t uart_config = {
    .baud_rate = 115200,                   // 设置波特率
    .data_bits = UART_DATA_8_BITS,         // 数据位8
    .parity = UART_PARITY_DISABLE,         // 优先级无
    .stop_bits = UART_STOP_BITS_1,         // 停止位1
    .flow_ctrl = UART_HW_FLOWCTRL_DISABLE, // 禁止硬件流控制
    .source_clk = UART_SCLK_APB,           // 使用APB时钟
};

/**
 * @brief UART2初始化
 *
 */
void UART2_Init()
{
    uart_param_config(UART_NUM_2, &uart_config);                              // 配置参数
    uart_set_pin(UART_NUM_2, 17, 16, UART_PIN_NO_CHANGE, UART_PIN_NO_CHANGE); // 设置引脚 RX = 16, TX = 17
    uart_driver_install(UART_NUM_2, BUF_SIZE, BUF_SIZE, 20, &uart2_queue, 0); // 安装驱动
    xTaskCreate(uart2_event_task, "uart2_event_task", 2048, NULL, 12, NULL);  // 创建UART2事件处理任务

    // 启用DMA模式
    uart_set_mode(UART_NUM_2, UART_MODE_UART);
    uart_enable_rx_intr(UART_NUM_2);
    uart_enable_tx_intr(UART_NUM_2, 1, 1);
}

MedianFilter filter_median_X(3);
MedianFilter filter_median_Y(3);
GaussianWeightedFilter filter_gaussian_weighted_X(8, 1.84f);
GaussianWeightedFilter filter_gaussian_weighted_Y(8, 1.84f);

/**
 * @brief uart2事件函数
 *
 * @param pvParameters
 */
static void IRAM_ATTR uart2_event_task(void *pvParameters)
{
    uart_event_t event;
    size_t buffered_size;
    uint8_t *dtmp = (uint8_t *)malloc(RD_BUF_SIZE);

    for (;;) // 无限循环
    {
        // 等待UART事件
        if (xQueueReceive(uart2_queue, (void *)&event, (portTickType)portMAX_DELAY))
        {
            //Serial.printf("recive:\n");
            bzero(dtmp, RD_BUF_SIZE);
            switch (event.type)
            {
            case UART_DATA:
                // 正常接收到数据
                buffered_size = uart_read_bytes(UART_NUM_2, dtmp, event.size, portMAX_DELAY);
                dtmp[buffered_size] = '\0'; // 添加终止符
                // 处理接收到的数据
                sscanf((const char *)dtmp, "%d,%d,%d,%d\r\n", &box[0], &box[1], &box[2], &box[3]);
                no_object_time=150;
                object_flag=1;
             
                //Serial.printf("position:%d,%d,%d,%d\n", box[0], box[1], box[2], box[3]);
                // ins
                //aim.rawX = box[0] + box[2] / 2 -(640 / 2);
                //aim.rawY = box[1] + box[3] / 2 - (640 / 2);
                aim.rawX = box[0]/2  + box[2] / 2 -(640 / 2);
                aim.rawY = box[1]/2  + box[3] / 2 - (640 / 2);

                aim.filteredX = filter_median_X.filter(aim.rawX);
                aim.filteredY = filter_median_Y.filter(aim.rawY);

                // aim.queueCtrlX.push(aim.filteredX);
                // aim.queueCtrlY.push(aim.filteredY);

                aim.linearInterpolation(aim.lastX, aim.filteredX, 1, aim.queueCtrlX);
                aim.linearInterpolation(aim.lastY, aim.filteredY, 1, aim.queueCtrlY);

                aim.lastX = aim.filteredX;
                aim.lastY = aim.filteredY;

                // Serial.printf("%.2f,%.2f,%.2f,%.4f\n",
                //               aim.rawX, aim.filteredX, aim.ctrlX, x_incPID.output);
                //Serial.printf("recive:%.2f,%.2f,%.2f,%.4f\n",
                              //aim.rawY, aim.filteredY, aim.ctrlY, y_incPID.output);
                // 输出解析结果
                // Serial.print("times: ");
                // Serial.println(uart2_rx_count);
                // uart2_rx_count += 1;
                // Serial.print("box: ");
                // Serial.print(box[0]);
                // Serial.print(", ");
                // Serial.print(box[1]);
                // Serial.print(", ");
                // Serial.print(box[2]);
                // Serial.print(", ");
                // Serial.print(box[3]);
                // Serial.print(" | idx: ");
                // Serial.print(idx);
                // Serial.print(" | p: ");
                // Serial.print(p);
                // Serial.print(" | label: ");
                // Serial.println(label);
                // ins

                // 操作显示
                LED_Red.Turn_Over();

                break;

            case UART_BREAK:
                // 中断错误
                Serial.println("Break Signal Detected");
                // 进行必要的错误处理或重置操作
                uart_flush_input(UART_NUM_2); // 清除接收缓冲区
                break;

            case UART_BUFFER_FULL:
                // 缓冲区溢出
                Serial.println("Buffer Full Error");
                uart_flush_input(UART_NUM_2); // 清除接收缓冲区
                break;

            case UART_FIFO_OVF:
                // FIFO溢出
                Serial.println("FIFO Overflow Error");
                uart_flush_input(UART_NUM_2); // 清除接收缓冲区
                break;

            default:
                break;
            }
        }
    }

    free(dtmp);
    vTaskDelete(NULL);
}
