#include "PF_Wireless.h"

// WiFi
const char *ssid = "PPF";           // WiFi名称
const char *password = "876543210"; // WiFi密码
String ip_address;                  // IP地址字符串
void WiFi_Connect();                // 连接WiFi

// MQTT
WiFiClient espClient;                       // 定义WiFi对象
const char *mqtt_broker = "121.37.217.218"; // 服务器地址
const char *clientid = "PPF";               // 自定义clientid
const char *topic = "/images/camera5";      // 定义Topic
const char *mqtt_username = "mqtt2";        // 用户名
const char *mqtt_password = "mqtt2";        // 密码
const int mqtt_port = 1883;                 // 端口
PubSubClient client(espClient);             // 定义MQTT连接对象
enum PUBLISH_COMMAND                        // MQTT指令集
{
    NONE = 0,
    GET_IP,
};
uint8_t publish_command = NONE;                                       // MQTT指令
void MQTT_Connect();                                                  // 连接MQTT函数
void MQTT_Call_Back(char *topic, byte *payload, unsigned int length); // MQTT回调函数

/**
 * @brief 连接WiFi
 *
 */
void WiFi_Connect()
{
    // 连接WIFI
    WiFi.begin(ssid, password);
    Serial.print("Connecting to WIFI");
    while (WiFi.status() != WL_CONNECTED)
    {
        delay(500);
        Serial.println(".");
    }
    Serial.println("Connection successful");

    // 获取本地IP地址
    IPAddress localIP = WiFi.localIP();
    ip_address = localIP.toString();
    Serial.print("IP Address: ");
    Serial.println(ip_address);
}

/**
 * @brief 连接MQTT服务器
 *
 */
void MQTT_Connect()
{
    // 连接到MQTT服务器
    client.setServer(mqtt_broker, mqtt_port);

    // 设置mqtt保持活跃时间 ms
    client.setKeepAlive(60);

    // 设置回调函数
    client.setCallback(MQTT_Call_Back);

    // 用户登录
    while (!client.connected())
    {
        Serial.printf("The client %s connects to the public mqtt broker\n", clientid);
        if (client.connect(clientid, mqtt_username, mqtt_password))
        {
            Serial.printf("%s successfully connected to MQTT server\n", clientid);
        }
        else
        {
            Serial.print("failed with state ");
            Serial.print(client.state());
        }
    }

    // 定阅主题
    client.subscribe(topic, 0);

    // 发布消息
    {
        // 构建发布字符串
        String publish_String = "ClientID: " + String(clientid) + "\nIP: " + ip_address + "\nConnect successful";

        // 确保字符数组足够大，并包含终止符
        char publish_Char[publish_String.length() + 1];
        publish_String.toCharArray(publish_Char, publish_String.length() + 1);

        // 发布消息
        client.publish(topic, publish_Char);
    }
}



/**
 * @brief MQTT回调函数
 *
 * @param topic
 * @param payload
 * @param length
 */
void MQTT_Call_Back(char *topic, byte *payload, unsigned int length)
{
    // 打印主题
    Serial.print("Message arrived in topic: ");
    Serial.println(topic);

    // 将payload转换为字符串，并打印
    char message[length + 1];
    memcpy(message, payload, length);
    message[length] = '\0';
    Serial.print("Message:");
    Serial.println(message);

    // 使用JsonDocument解析JSON数据
    JsonDocument doc;
    DeserializationError error = deserializeJson(doc, message);
    if (error)
    {
        Serial.print("deserializeJson() failed: ");
        Serial.println(error.f_str());
        return;
    }

    // 对"direction"字段处理
    const char *direction = doc["direction"];
    if (direction)
    {
        Serial.print("Direction: ");
        Serial.println(direction);

        // 根据direction的值执行操作
        if (strcmp(direction, "up") == 0)
        {
            y_servo.logic_set_angle -= 10;
        }
        else if (strcmp(direction, "down") == 0)
        {
            y_servo.logic_set_angle += 10;
        }
        else if (strcmp(direction, "left") == 0)
        {
            x_servo.logic_set_angle += 10;
        }
        else if (strcmp(direction, "right") == 0)
        {
            x_servo.logic_set_angle -= 10;
        }
    }

    // 对"command"字段处理
    const char *command = doc["command"];
    if (command)
    {
        Serial.print("Command: ");
        Serial.println(command);

        // 根据command的值执行操作
        if (strcmp(command, "ip") == 0)
        {
            if (!publish_command)
            {
                publish_command = GET_IP;
            }
        }
        else if (strcmp(command, "turn_over") == 0)
        {
            LED_Blue.Turn_Over();
        }
        else if (strcmp(command, "turn_off") == 0)
        {
            LED_Blue.Turn_Off();
        }
        else if (strcmp(command, "turn_on") == 0)
        {
            LED_Blue.Turn_On();
        }
    }

    Serial.println("-----------------------");
}

/**
 * @brief MQTT循环函数
 *
 */
void MQTT_Loop()
{
    client.loop();

    switch (publish_command)
    {
    case NONE:;
        break;
    case GET_IP:
    {
        // 清除
        publish_command = NONE;

        String publish_String = "ClientID: " + String(clientid) + "\nIP: " + ip_address;

        // 确保字符数组足够大，并包含终止符
        char publish_Char[publish_String.length() + 1];
        publish_String.toCharArray(publish_Char, publish_String.length() + 1);

        // 发布消息
        client.publish(topic, publish_Char);
    }
    break;
    default:
        break;
    }
}
