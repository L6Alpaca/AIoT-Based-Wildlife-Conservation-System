// pages/home/home.js
const app = getApp()

const db = wx.cloud.database()

Page({

  /**
   * 页面的初始数据
   */
  data: {
    swiperList: [],
    animalList: [],
    animalLabel: ['中华秋沙鸭',
                  '丹顶鹤',
                  '云豹',
                  '亚洲象',
                  '儒艮',
                  '台湾猴',
                  '台湾鬣羚',
                  '叶猴',
                  '四爪陆龟',
                  '坡鹿',
                  '塔尔羊',
                  '孔雀雉',
                  '扬子鳄',
                  '扭角羚',
                  '普氏原羚',
                  '朱鹮',
                  '梅花鹿',
                  '河狸',
                  '灰腹角雉',
                  '熊狸',
                  '熊猫',
                  '熊猴',
                  '白唇鹿',
                  '白头鹤',
                  '白尾海雕',
                  '白颈长尾雉',
                  '白鹤',
                  '紫貂',
                  '红胸角雉',
                  '绿孔雀',
                  '花豹',
                  '蒙古野驴',
                  '蓝鹇',
                  '藏羚羊',
                  '虎',
                  '虹雉',
                  '蜂猴',
                  '褐马鸡',
                  '西藏野驴',
                  '豚尾猴',
                  '豚鹿',
                  '貂熊',
                  '赤斑羚',
                  '赤颈鹤',
                  '遗鸥',
                  '野牛',
                  '野牦牛',
                  '普氏野马',
                  '野骆驼',
                  '金丝猴',
                  '金钱豹',
                  '长臂猿',
                  '雪豹',
                  '马来熊',
                  '高鼻羚羊',
                  '鸨',
                  '麋鹿',
                  '黄腹角雉',
                  '黑头角雉',
                  '黑长尾雉',
                  '黑颈长尾雉',
                  '黑颈鹤',
                  '黑麂',
                  '鼋',
                  '鼷鹿'],
    maxPage: 59,
    Page: 0,
    isloading: false
  },

  goto(){
    wx.navigateTo({
      url: 'pages/333/333',
    })
  },

  setValue(key, value) {
    this.setData({
      [key]: value,
    });
  },

  getswiperList() {
   db.collection("animal").where({
     name:"丹顶鹤"
   }).get({
    success: (res) => {
      this.setData({
        swiperList: [...this.data.swiperList, res.data[0]]
      })
    }
   }),
   db.collection("animal").where({
    name:"云豹"
  }).get({
   success: (res) => {
     this.setData({
       swiperList: [...this.data.swiperList, res.data[0]]
     })
   }
  }),
  db.collection("animal").where({
    name:"朱鹮"
  }).get({
   success: (res) => {
     this.setData({
       swiperList: [...this.data.swiperList, res.data[0]]
     })
   }
  }),
  db.collection("animal").where({
    name:"叶猴"
  }).get({
   success: (res) => {
     this.setData({
       swiperList: [...this.data.swiperList, res.data[0]]
     })
   }
  })
  },
  getanimalList() {
    this.setData({
      isloading: true
    })
    wx.showLoading({
      title: '数据加载中...',
    })

    for (var i = this.data.Page; i < this.data.Page + 5; i ++)
    {
      db.collection("animal").where({
        name:this.data.animalLabel[i]
      }).get({
        success:res=>{
          this.setData({
            animalList:[...this.data.animalList,res.data[0]]
          })
        },
      })
    }
    //隐藏 loading 效果
    wx.hideLoading()
    this.setData({
      isloading: false
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    this.getswiperList()
    this.getanimalList()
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
    if (this.data.Page >= this.data.maxPage) {
      // 证明没有下一页数据
      return wx.showToast({
        title: '数据加载完毕!',
        icon: 'none'
      })
    }
    if (this.data.isloading) return
    this.setData({
      Page: this.data.Page + 5
    })
    this.getanimalList()
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  },
  showList(){
    console.log(this.data.swiperList)
  }
})