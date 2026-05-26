// pages/monitor/monitor_info/monitor_info.js
var app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    index: null,
    client: null,
    cameraon: false,
    cameracount: 0,
    cameracolor: 'primary',
    microcount: 0,
    microcolor: 'primary',
    pubTopic: null,
    pubMsg: null,
    aroundCamera: ["http://192.168.137.11:81/stream1", "http://192.168.137.12:81/stream2", "http://192.168.137.13:81/stream3", "http://192.168.137.11:18813/", "http://192.168.137.47:18813/", "http://192.168.137.228:18813"],
    imageData: null,
    subTopic: '/images/camera/message',
    moveList:['https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/page/up.png?sign=8dcc64be863a80a53eccdae7f4528757&t=1720660659',
    'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/page/down.png?sign=fb62ccd4d61aec1b7024b39f347f0a6e&t=1720660686',
  'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/page/l.png?sign=7dd19d8720583ef134d17a0ed48889f1&t=1720660699',
'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/page/r.png?sign=06d60f39321bfddcb5b4b194a0f3d7df&t=1720660710',
'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/page/photo.png?sign=19e6075d7e7868dfafe78cef80bc2068&t=1720660722',
'',
'']
  },
  goBack:function(){
    wx.switchTab({
      url: '/pages/monitor/monitor',
    })
  },

  caremaConfig() {
    var color = ['warn', 'primary']
    if (this.data.client) {
      if (this.data.cameracount % 2 === 1) {
        this.setData({
          cameraon: true
        })
      }
      else {
        this.setData({
          cameraon: false
        })
      }
      this.setData({
        cameracount: this.data.cameracount + 1,
        cameracolor: color[this.data.cameracount % 2]
      })
    }
    else {
    wx.showToast({
      title: "请先点击连接",
      icon: "error",
    });
    }
  },

  microConfig() {
    var color = ['warn', 'primary']
    this.setData({
      subTopic: 'Micro'
    })
    if (this.data.client) {
      if (this.data.microcount % 2 === 0) {
        this.setData({
          microon: false
        })
      }
      if (this.data.microcount % 2 === 1) {
        this.setData({
          microon: true
        })
      }
    this.setData({
      microcount: this.data.microcount + 1,
      microcolor: color[this.data.microcount % 2]
    })
  }
  else {
  wx.showToast({
    title: "请先点击连接",
    icon: "error",
  });
  }
  },  

  cameraup() {
    if(this.data.cameraon) {
      this.setData({
        pubMsg: '{\n  "direction": "up",\n  "abc": "222"\n}'
      })
      this.publish()
    }
    else {
      wx.showModal({
        content: '请连接摄像头',
        showCancel: false,
      })
    }
  },

  cameradown() {
    if(this.data.cameraon) {
      this.setData({
        pubMsg: '{\n  "direction": "down",\n  "abc": "222"\n}'
      })
      this.publish()
    }
    else {
      wx.showModal({
        content: '请连接摄像头',
        showCancel: false,
      })
  }
  },

  cameraleft() {
    if(this.data.cameraon) {
      this.setData({
        pubMsg: '{\n  "direction": "left",\n  "abc": "222"\n}'
      })
      this.publish()
    }
    else {
      wx.showModal({
        content: '请连接摄像头',
        showCancel: false,
      })
  }
  }, 

  cameraright() {
    if(this.data.cameraon) {
      this.setData({
        pubMsg: '{\n  "direction": "right",\n  "abc": "222"\n}'
      })
      this.publish()
    }
    else {
      wx.showModal({
        content: '请连接摄像头',
        showCancel: false,
      })
  }
  }, 

  publish() {
    if (this.data.client) {
      this.data.client.publish(this.data.pubTopic, this.data.pubMsg);
      return;
    }
    wx.showToast({
      title: "请先登录",
      icon: "error",
    });
  },

  subscribe() {
    if (this.data.client) {
      this.data.client.subscribe(this.data.subTopic);
      return;
    }
  },

  unsubscribe() {
    if (this.data.client) {
      this.data.client.unsubscribe(this.data.subTopic);
      return;
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      client: app.globalData.hasLogin
    })
    if(this.data.client)
      this.setData({
        pubTopic: options.topic,
        imageData: this.data.aroundCamera[options.id],
        cameraon: true,
      })
      console.log(this.data.pubTopic)
    if(!this.data.client)
      wx.showToast({
        title: '请先登录',
        icon: 'error'
      });
    this.subscribe()
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow(options) {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    this.unsubscribe()
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})