// pages/contact/contact.js
import mqtt from "../../utils/mqtt.min.js";
var app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {

    Openid1:'', 
    client: null,
    username: '',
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

  //获取用户openid
  getOpenid(){
    const that = this
    wx.login({
      success (res) {
        if (res.code) {
          // 发起网络请求
          wx.request({
            url: 'https://api.weixin.qq.com/sns/jscode2session',
            data: {
              appid: 'wx62fa043e8faa620c',
              secret: 'd83a617258670a5f40dfaf68b0894b30',
              js_code: res.code,
              grant_type: 'authorization_code'
            },
            success: res => {
              if (res.data.openid) {
                console.log('成功获取openid:', res.data.openid);
                // 更新data中的Openid1值
                that.setData({
                  Openid1: res.data.openid
                });
              } else {
                console.error('获取openid失败:', res.data.errmsg);
              }
            },
            fail: err => {
              console.error('请求失败:', err.errMsg);
            }
          });
        } else {
          console.log('登录失败！' + res.errMsg);
        }
      }
    });
  },

  exitclinet() {
    if (this.data.client) {
      this.disconnect()
    }
    else {
      wx.showToast({
        title: '请先登录',
        icon: 'error',
      })
    }
  },

  tuichu() {
    wx.setStorageSync('user2', null)
    this.setData({
        userInfo: null,
    })
},
/**
 * 授权获取头像昵称相关
 */


/**
 * 关闭/打开弹框
 */
closeTank(e) {
    if (!this.data.userInfo_tank) {
        wx.cloud.database().collection('user2').where({
          _openid:Openid1
        }).get().then(res => {
                console.log("用户信息====", res);
                if (res.data.length) {
                    this.setData({
                        userInfo: res.data[0],
                        userInfo_tank: false,
                    })

                    wx.setStorageSync('user2', res.data[0]);
                } else {
                    console.log("还未注册====", res)
                    this.setData({
                        userInfo_tank: true
                    })
                }
            }).catch(res => {
                console.log('请添加user表')
            })
    } else {
        this.setData({
            userInfo_tank: false
        })
    }

},
/**
 * 获取头像
 */
onChooseAvatar(e) {
    console.log(e);
    this.setData({
        avatarUrl: e.detail.avatarUrl
    })
},
/**
 * 获取用户昵称
 */
getNickName(e) {
    console.log(e);
    this.setData({
        nickName: e.detail.value
    })
},

/**
 * 提交
 */
submit(e) {
    if (!this.data.avatarUrl) {
        return wx.showToast({
            title: '请选择头像',
            icon: 'error'
        })
    }
    if (!this.data.nickName) {
        return wx.showToast({
            title: '请输入昵称',
            icon: 'error'
        })
    }
    this.setData({
        userInfo_tank: false
    })
    wx.showLoading({
        title: '正在注册',
        mask: 'true'
    })
    let tempPath = this.data.avatarUrl

    let suffix = /\.[^\.]+$/.exec(tempPath)[0];
    console.log(suffix);

    //上传到云存储
    wx.cloud.uploadFile({
        cloudPath: 'userimg/' + new Date().getTime() + suffix, //在云端的文件名称
        filePath: tempPath, // 临时文件路径
        success: res => {
            console.log('上传成功', res)
            let fileID = res.fileID
            wx.hideLoading()
            wx.cloud.database().collection('user2')
                .add({
                    data: {

                        avatarUrl: fileID,
                        nickName: this.data.nickName
                    }
                }).then(res => {
                    let user = {
                        avatarUrl: fileID,
                        nickName: this.data.nickName
                    }
                    // 注册成功
                    console.log('注册成功')
                    wx.setStorageSync('user2', user);

                    this.setData({
                        userInfo: user,
                    })
                }).catch(res => {
                    console.log('注册失败', res)
                    wx.showToast({
                        icon: 'error',
                        title: '注册失败',
                    })
                })

        },
        fail: err => {
            wx.hideLoading()
            console.log('上传失败', res)
            wx.showToast({
                icon: 'error',
                title: '上传头像错误',
            })
        }
    })
},

  disconnect() {
    this.data.client.end();
    this.setData({
      client: null
    })
    wx.setStorage({
      data: this.data.client,
      key: 'userInfo'
    });
    wx.showToast({
      title: "成功断开连接",
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.getOpenid()
  },
  //退出登录
  tuichu() {
    wx.setStorageSync('user2', null)
    this.setData({
        userInfo: null,
    })
},
/**
 * 授权获取头像昵称相关
 */


/**
 * 关闭/打开弹框
 */
closeTank(e) {
  this.logIn()
    if (!this.data.userInfo_tank) {
        wx.cloud.database().collection('user2')
            .get()
            .then(res => {
                console.log("用户信息====", res);
                if (res.data.length) {
                    this.setData({
                        userInfo: res.data[0],
                        userInfo_tank: false,
                    })

                    wx.setStorageSync('user2', res.data[0]);
                } else {
                    console.log("还未注册====", res)
                    this.setData({
                        userInfo_tank: true
                    })
                }
            }).catch(res => {
                console.log('编程小石头提醒你请添加user表')
            })
    } else {
        this.setData({
            userInfo_tank: false
        })
    }

},
/**
 * 获取头像
 */
onChooseAvatar(e) {
    console.log(e);
    this.setData({
        avatarUrl: e.detail.avatarUrl
    })
},
/**
 * 获取用户昵称
 */
getNickName(e) {
    console.log(e);
    this.setData({
        nickName: e.detail.value
    })
},

/**
 * 提交
 */
submit(e) {
    if (!this.data.avatarUrl) {
        return wx.showToast({
            title: '请选择头像',
            icon: 'error'
        })
    }
    if (!this.data.nickName) {
        return wx.showToast({
            title: '请输入昵称',
            icon: 'error'
        })
    }
    this.setData({
        userInfo_tank: false
    })
    wx.showLoading({
        title: '正在注册',
        mask: 'true'
    })
    let tempPath = this.data.avatarUrl

    let suffix = /\.[^\.]+$/.exec(tempPath)[0];
    console.log(suffix);

    //上传到云存储
    wx.cloud.uploadFile({
        cloudPath: 'userimg/' + new Date().getTime() + suffix, //在云端的文件名称
        filePath: tempPath, // 临时文件路径
        success: res => {
            console.log('上传成功', res)
            let fileID = res.fileID
            wx.hideLoading()
            wx.cloud.database().collection('user2')
                .add({
                    data: {
                        avatarUrl: fileID,
                        nickName: this.data.nickName
                    }
                }).then(res => {
                    let user = {
                        avatarUrl: fileID,
                        nickName: this.data.nickName
                    }
                    // 注册成功
                    console.log('注册成功')
                    wx.setStorageSync('user2', user);

                    this.setData({
                        userInfo: user,
                    })
                }).catch(res => {
                    console.log('注册失败', res)
                    wx.showToast({
                        icon: 'error',
                        title: '注册失败',
                    })
                })

        },
        fail: err => {
            wx.hideLoading()
            console.log('上传失败', res)
            wx.showToast({
                icon: 'error',
                title: '上传头像错误',
            })
        }
    })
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
    if(app.globalData.hasLogin)
      this.setData({
        client: app.globalData.hasLogin,
        username: app.globalData.hasLogin.options.clientId
      })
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

  },
  //连接mtqq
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
})