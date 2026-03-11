Page({
  data: {
    dateInfo: {
      day: '14',
      lunar: '二月廿七',
      ganzhi: '丙午马年 壬辰月 戊午日',
      yi: ['开光', '出行', '交易'],
      ji: ['祈福', '出火', '置产']
    }
  },

  onLoad(options) {
    // 后续可以在这里获取真实日期数据
  },

  handleOrder() {
    wx.showToast({
      title: '功能开发中',
      icon: 'none'
    })
  }
});