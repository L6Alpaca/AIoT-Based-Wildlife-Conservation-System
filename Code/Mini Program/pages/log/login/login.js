// pages/home/home.js
import mqtt from "../../../utils/mqtt.min.js";
var app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    pic: null, //接收图片信息
    client: null,
    conenctBtnText: '登录',
    receivedMsg: '',
    mqttOptions: {
      username: "penghao1",
      password: "penghao1",
      reconnectPeriod: 0, // 1000毫秒，设置为 0 禁用自动重连，两次重新连接之间的间隔时间
      connectTimeout: 5 * 1000, // 5秒，连接超时时间
    },
  },

  setValue(key, value) {
    this.setData({
      [key]: value,
    });
  },

  setUsername(e) {
    this.setValue('mqttOptions.username', e.detail.value)
  },

  setPassword(e) {
    this.setValue('mqttOptions.password', e.detail.value)
  },

  logIn(e) {
    this.connect()
  },

  sleep(numberMillis) {
    var now = new Date();
    var exitTime = now.getTime() + numberMillis
    while(true) {
      now = new Date();
      if (now.getTime() > exitTime)
        return;
    }
  },

  connect() {
    // MQTT-WebSocket 统一使用 /path 作为连接路径，连接时需指明，但在 EMQX Cloud 部署上使用的路径为 /mqtt
    // 因此不要忘了带上这个 /mqtt !!!
    // 微信小程序中需要将 wss 协议写为 wxs，且由于微信小程序出于安全限制，不支持 ws 协议
    let flag = false
    {
      this.setValue("conenctBtnText", "连接中...");
      const clientId = new Date().getTime();
      this.data.client = mqtt.connect(`wxs://iot-server123.cn:443/mqtt`, {
        ...this.data.mqttOptions,
        clientId,
      });
      
      /* 将客户数据保存到系统存储中 */
      wx.setStorage({
        data: this.data.client,
        key: 'userInfo'
      });

      /* 连接成功 */
      this.data.client.on("connect", () => {
        flag = true 
        
        wx.showToast({
          title: "登录成功",
          icon: 'success',
          duration: 1500,
        });

        /* 连接成功 */
        app.globalData.hasLogin = this.data.client
        console.log(app.globalData.hasLogin)
        this.sleep(500)
          wx. switchTab({      
            url: '/pages/log/log'
          })

          for(var i = 0; i < 2; i ++) {
            this.data.client.on("message", (topic, payload) => {
              wx.showModal({
                content: `收到消息 - Topic: ${topic}，Payload: ${payload}`,
                showCancel: false,
              });
              const currMsg = this.data.receivedMsg ? `<br/>${payload}` : payload;
              this.setValue("receivedMsg", this.data.receivedMsg.concat(currMsg));
              console.log(this.data.receivedMsg)
            });
          }

        this.data.client.on("error", (error) => {
          this.setValue("conenctBtnText", "登录");
          console.log("onError", error); 
          wx.showToast({
            title: "登录失败",
          });
        });

        this.data.client.on("reconnect", () => {
          this.setValue("conenctBtnText", "连接");
          console.log("reconnecting...");
        });

        this.data.client.on("offline", () => {
          this.setValue("conenctBtnText", "连接");
          console.log("onOffline");
        });
        
      });
    }

  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide: function () {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload: function () {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})