// app.js
App({
  onLaunch: function () {
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        // 此处请填入环境 ID, 环境 ID 可在微信开发者工具右上顶部工具栏-云开发-设置-环境ID获取
        env: 'home-kitchen-1g0hygih8d2392b8', 
        traceUser: true,
      });
    }

    this.globalData = {};
  },
});
