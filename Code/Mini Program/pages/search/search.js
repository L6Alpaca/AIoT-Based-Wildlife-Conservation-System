// pages/search/search.js

const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    keyword:"",
    animalList:[],
    cond:false,
    keyword1:"",
    description1:"",
    keyword2:"",
    description2:""
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

  },

  onChange(e){
    this.setData({
      keyword:e.detail
    })
  },

  onSearch(){
    console.log(this.data.keyword)
    this.getData()
  },

  getData(e){
    let searchKey = this.data.keyword
    if(searchKey == '')
    {
      this.setData({
        keyword1:searchKey,
        description1:"null"
      })
      return
    }

    var db = wx.cloud.database()
    db.collection('animal').where({
      name: db.RegExp({
        regexp:searchKey,
        options:'i',
      })
    }).get().then(res=>{
      this.setData({
        animalList:res.data
      })
      console.log(this.data.animalList)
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