// pages/classification/classification.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    animalList: [],
    animalInfo: [],
    array: ['默认排序', '一级一等', '一级二等', '一级三等', '一级四等', '一级五等', '一级六等', '一级七等', '一级八等', '一级九等'],
    animalLabel: [
      '中华秋沙鸭',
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
      '豹',
      '貂熊',
      '赤斑羚',
      '赤颈鹤',
      '遗鸥',
      '野牛',
      '野牦牛',
      '野马',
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
      '鼷鹿'
      ],
    first: [
      '大熊猫',
      '朱鹮',
      '高鼻羚羊',
      '云豹',
      '野马',
      '亚洲象',
      '虎',
      '雪豹',
      '豹',
      '金丝猴',
      ],
    second: [
        '白唇鹿',
        '熊狸',
        '黑麂',
        '野牛',
        '坡鹿',
        '普氏原羚',
        '麋鹿',
       '河狸',
       '叶猴',
        '赤颈鹤',
        '长臂猿',
        '扭角羚',
        '扬子鳄',
        '野骆驼',
        '台湾猴',
      ],
    thrid: [
      '白鹤',
      '熊猴',
      '蓝鹇',
      '黄腹角雉',
      '灰腹角雉',
      '蒙古野驴',
      '丹顶鹤',
      '豚鹿',
      '孔雀雉',
      '鼷鹿',
      '豚尾猴',
      '貂熊',
      '绿孔雀',
      '黑颈鹤',
      '白尾海雕',
      '台湾鬣羚',
      '梅花鹿',
      '白头鹤',
      '黑头角雉',
      '褐马鸡',
      '马来熊',
      '中华秋沙鸭',
      '野牦牛',
      '藏羚',
    ],
    forth: [
      '赤斑羚',
      '巨蜥',
      '白鹳',
      '玉带海雕',
      '红胸角雉',
      '金雕',
      '北山羊',
      '鳄蜥',
      '短尾信天翁',
      '拟兀鹫',
      '黑鹳',
      '胡兀鹫',
      '黑长尾雉',
      '遗鸥',
      '白腹军舰鸟',
      '塔尔羊',
      '蟒',
      '虎头海雕',
      '虹雉',
      '白颈长尾雉',
      '黑颈长尾雉',
      '白肩雕',
    ],
    fifth: [
      '紫貂',
      '蜂猴',
    ],
    sixth: [
      '雉鹑',
      '四川山鹧鸪',
      '细嘴松鸡',
      '西藏野驴',
      '海南山鹧鸪',
      '斑尾榛鸡',
    ],
    seventh: [
      '金斑喙凤蝶',
      '中华蛩蠊',
    ],
    eighth: [
      '鸨',
    ],
    ninth: [
      '四爪陆龟',
    ],
    index: 0,
    Page: 0,
    isloading: false,
    maxPage: 0
  },

  getanimalList(animal) {
    console.log(animal)
    this.setData({
      isloading: true
    })

    wx.showLoading({
      title: '数据加载中...',
    })

    if (this.data.Page + 5 < this.data.maxPage)
    {
      for (var i = this.data.Page; i < this.data.Page + 5; i ++)
      {
      wx.request({
      url: `https://baike.deno.dev/item/${animal[i]}`,
      method: 'GET',
      success: (res) => {
        this.setData({
          animalInfo: [...this.data.animalInfo, res.data.data]
        })
      }
    })
    }
  }
  else 
  {
    for (var i = this.data.Page; i < this.data.maxPage; i ++)
      {
      wx.request({
      url: `https://baike.deno.dev/item/${animal[i]}`,
      method: 'GET',
      success: (res) => {
        this.setData({
          animalInfo: [...this.data.animalInfo, res.data.data]
        })
      }
    })
    }
  }
    //隐藏 loading 效果
    wx.hideLoading()
    this.setData({
      isloading: false
    })
  },

  bindPickerChange: function(e) {
    console.log('picker发送选择改变，携带值为', e.detail.value)
    this.setData({
      index: e.detail.value,
      Page: 0
    })
    switch(this.data.index)
    {
      case '0': this.setData({
        animalList: this.data.animalLabel
      });
      break;
      case '1': this.setData({
        animalList: this.data.first
      });
      break;
      case '2': this.setData({
        animalList: this.data.second
      });
      break;
      case '3': this.setData({
        animalList: this.data.thrid
      });
      break;
      case '4': this.setData({
        animalList: this.data.forth
      });
      break;
      case '5': this.setData({
        animalList: this.data.fifth
      });
      break;
      case '6': this.setData({
        animalList: this.data.sixth
      });
      break;
      case '7': this.setData({
        animalList: this.data.seventh
      });
      break;
      case '8': this.setData({
        animalList: this.data.eighth
      });
      break;
      case '9': this.setData({
        animalList: this.data.ninth
      });
      break;
    }
    this.setData({
      maxPage: this.data.animalList.length,
      animalInfo: []
    })
    this.getanimalList(this.data.animalList)
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.setData({
      animalList: this.data.animalLabel
    })
    this.setData({
      maxPage: this.data.animalList.length
    })
    this.getanimalList(this.data.animalList)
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
    this.getanimalList(this.data.animalList)
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  }
})