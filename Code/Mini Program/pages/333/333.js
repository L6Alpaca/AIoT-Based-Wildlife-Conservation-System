// pages/333/333.js
const that = this
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    openId:"",
    content:"",
    pic: "",
    pic1:"",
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
    '豹',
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
    animalList:[],
    Openid1: ''
  },

  onWXClick(){
    var that = this;
    console.log('微信授权登录被点击');
    wx.getUserProfile({
      desc: '完善用户信息',
      success:(res)=>{
        console.log("授权成功");
        wx.switchTab({
          url: 'pages/index/index',
        })
      },
      fail:res=>{
        console.log("授权失败")
      }
    })
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
  },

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

  chilk(){
    console.log(this.data.Openid1)
  },
  getData(){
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

  getpic(){
    wx.cloud.downloadFile({
      fileID:this.data.pic,
      success:res=>{
        console.log(res.tempFilePath)
      },
      fail:console.error
    })
  },

  addData(){
    for(let i = 0; i < 74; i++){
      db.collection("animal").where({
        name: this.data.animalLabel[i]
      }).get({
        success:res=>{
          this.setData({
            content : res.data[0].content
          })
        }
      }),
      db.collection("animal1").add({
        data:{
          name:this.data.animalLabel[i],
          pic:"cloud://dev-6gpr0knveb78f4d4.6465-dev-6gpr0knveb78f4d4-1327816065/animal/pic/"+this.data.animalLabel[i]+".jpg",
          content: this.data.content
        }
      })
    }
  },
  getanimalList(){
    for(let i = 0; i < 67; i++)
    {
      db.collection("animal").where({
        name:this.data.animalLabel[i]
      }).get({
        success:res=>{
          this.setData({
            animalList:[...this.data.animalList,res.data[0]]
          }),
          console.log(res.data[0])
        },
      })
    }
  },

  changeData(){
    for(let i = 0; i < 74; i++)
    {
      db.collection("animal").doc(name).update()
    }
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