// pages/log/leave/leave.js
var app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    msg: '请输入留言'
  },

  msgchange(e) {
    this.setData({
      msg: e.detail.value
    })
  },

  msgclear(e) {
    this.setData({
      msg: ''
    })
  },

  submsg() {
    if (this.data.msg == '' | this.data.msg == '请输入留言')  {
      wx.showToast({
        title: '请输入留言',
        icon: 'none'
      })
    }
    else {
      this.publish()
      wx.showToast({
        title: '留言成功',
      })
    }
  },
  publish() {
    if (this.data.client) {
      this.data.client.publish(this.data.pubTopic, this.data.msg);
      return;
    }
    wx.showToast({
      title: "请先登录",
      icon: "error",
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      client: app.globalData.hasLogin,
      pubTopic: '/message/leave'
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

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