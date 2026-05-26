// pages/reserve/reserve.js
const app = getApp()
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    reserveList:['卧龙自然保护区','九寨沟自然保护区', '可可西里自然保护区', '盐城湿地珍禽自然保护区', 
                  '扎龙自然保护区', '白水江自然保护区', '大丰麋鹿自然保护区', '牛背梁自然保护区', 
                '达赉湖自然保护区', '佛坪自然保护区'],
    reserveList1:[],
  },
  getanimalList() {
    wx.showLoading({
      title: '数据加载中...',
    })

      db.collection("reserve").get({
        success:res=>{
          this.setData({
            reserveList1:res.data
          })
        },
      })
    //隐藏 loading 效果
    wx.hideLoading()
    this.setData({
      isloading: false
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getanimalList()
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