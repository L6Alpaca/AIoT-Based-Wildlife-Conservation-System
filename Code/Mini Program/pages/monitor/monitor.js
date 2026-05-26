// pages/monitor/monitor.js
var app = getApp()
const dp = wx.cloud
Page({

  /**
   * 页面的初始数据
   */
  data: {
    client: null,
    centerCamera: "http://192.168.137.87:8000/stream",
    topicList: ['/images/camera1', '/images/camera2','/images/camera3', '/images/camera4', '/images/camera5', '/images/camera6'],
    microList: ['http://192.168.0.5'],
    cameraList:[
      'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/0.png?sign=ec2c7ea960422edbe5d9f693b19885f4&t=1720660339',
      'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/1.png?sign=9cf0f5b36fe12de30ea3f0ef26dff82e&t=1720660353',
      'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/2.png?sign=6a742e27fa325748d117455a28181006&t=1720660363',
      'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/3.png?sign=7d64bab46313acf40d2e93018d72e36e&t=1720660375',
      'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/4.png?sign=3f487a845de46b61d2939343d9065ad8&t=1721722842',
      'https://6465-dev-6gpr0knveb78f4d4-1327816065.tcb.qcloud.la/monitor/5.png?sign=9318db6c89f6ad9e5be9ea0bd8c77262&t=1721722856'
    ]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    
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
    this.setData({
      client: app.globalData.hasLogin
    })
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