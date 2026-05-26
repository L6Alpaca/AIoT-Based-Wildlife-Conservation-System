//app.js
App({
  onLaunch: function () {

    wx.cloud.init({
      env:'{%TCB_ENV_ID%}',

      traceUser:false,
    });

    // 展示本地存储能力
    var logs = wx.getStorageSync('logs') || []
    logs.unshift(Date.now())
    wx.setStorageSync('logs', logs)


    // 获取用户信息
    wx.getSetting({
      success: res => {
        if (res.authSetting['scope.userInfo']) {
          // 已经授权，可以直接调用 getUserInfo 获取头像昵称，不会弹框
          wx.getUserInfo({
            success: res => {
              // 可以将 res 发送给后台解码出 unionId
              this.globalData.userInfo = res.userInfo

              // 由于 getUserInfo 是网络请求，可能会在 Page.onLoad 之后才返回
              // 所以此处加入 callback 以防止这种情况
              if (this.userInfoReadyCallback) {
                this.userInfoReadyCallback(res)
              }
            }
          })
        }
      }
    })
    if(!wx.cloud){
      console.error('请使用 2.2.3 或以上的基础库以使用云能力')
    }else{
      wx.cloud.init({
        env:`dev-6gpr0knveb78f4d4`,
        traceUser:true
      })
      console.log(wx.cloud)
    }
  },
  globalData: {
    userInfo: null,
    hasLogin: false,
    cameraconfig: [true, true]
  },
  
})