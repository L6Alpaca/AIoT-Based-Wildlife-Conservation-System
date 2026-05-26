// pages/details/detials.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    name: '',
    pic: null,
    description: null,
    /* 数据列表（说明+具体） */
    dataList: [],
    labelList: []
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      name: options.name,
      pic: options.pic,
      description: options.description,
      detailList: []
    })
    wx.request({
      url: `http://baike.especies.cn/api/v1/descriptionType?apiKey=0e42b39dff40423c8156ce276de67139&scientificName=${this.data.name}&datasourceName=中国动物志数据库&type=animal`,
      method: 'POST',
      success: (res) => {
        this.setData({
          detailList: res.data.data.desType
        })
        if (this.data.detailList != null)
        {
        for (var item = 0; item < this.data.detailList.length; item ++)
        {
          var keys = Object.keys(this.data.detailList[item])
          var values = Object.values(this.data.detailList[item])
          this.setData({
            labelList: [...this.data.labelList, values[0]]  //储存数据描述
          })
          wx.request({
            url: `http://baike.especies.cn/api/v1/description?scientificName=${this.data.name}&datasourceName=中国动物志数据库&type=animal&apiKey=0e42b39dff40423c8156ce276de67139&descriptionType=${keys[0]}`,
            method: 'POST',
            success: (res) => {
              this.setData({
                dataList: [...this.data.dataList, res.data.data.DescriptionInfo[0].descontent]
              })
              console.log(this.data.dataList)
              console.log(this.data.labelList)
            }
          })
        }
      }
      }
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