const db = wx.cloud.database();

Page({
  data: {
    foods: [],
    loading: true,
    searchResult: [],
    selectedFood: null,
    categories: ["全部"],
    selectedCategory: "全部",
    layoutColumns: 3 // 默认3列
  },

  onLoad(options) {
    this.getFoodList();

    // 读取用户布局偏好
    const savedLayout = wx.getStorageSync('foodLayoutColumns');
    if (savedLayout) {
      this.setData({ layoutColumns: savedLayout });
    }
  },

  async getFoodList() {
    this.setData({ loading: true });
    try {
      // 由于小程序端限制，这里我们一次获取较多数量（如100），在前端进行筛选
      const res = await db.collection('foods').limit(100).get();
      const foods = res.data;
      // 从返回的食材数据中动态提取不重复的分类
      const categories = ["全部", ...new Set(foods.map(f => f.category).filter(c => c))];

      this.setData({ 
        foods: foods,
        categories: categories, // 确保更新 categories
        loading: false 
      });
      this.applyFilters(); // 应用初始筛选
    } catch (err) {
      console.error('获取食材列表失败', err);
      this.setData({ loading: false });
    }
  },

  // 应用所有筛选条件
  applyFilters() {
    const { foods, selectedCategory, searchKeyword } = this.data;
    let result = foods;

    // 按分类筛选
    if (selectedCategory && selectedCategory !== "全部") {
      result = result.filter(food => food.category === selectedCategory);
    }

    // 按关键词筛选
    if (searchKeyword) {
      result = result.filter(food => food.foodName.includes(searchKeyword));
    }

    this.setData({ searchResult: result });
  },

  // 分类选择变化
  onCategoryChange(e) {
    this.setData({
      selectedCategory: this.data.categories[e.detail.value]
    });
    this.applyFilters();
  },

  // 切换布局
  changeLayout() {
    const layouts = [2, 3, 4];
    const itemList = layouts.map(n => `${n}×${n} 排列`);
    wx.showActionSheet({
      itemList: itemList,
      success: res => {
        const newLayout = layouts[res.tapIndex];
        this.setData({ layoutColumns: newLayout });
        wx.setStorageSync('foodLayoutColumns', newLayout);
      }
    });
  },

  // 搜索功能
  onSearch(e) {
    const keyword = e.detail.value.trim();
    this.setData({ searchKeyword: keyword });
    this.applyFilters();
  },

  // 选择食材
  selectFood(e) {
    this.setData({ selectedFood: e.currentTarget.dataset.food });
  },

  // 确认选择
  handleConfirm() {
    if (!this.data.selectedFood) {
      wx.showToast({ title: '请选择一个食材', icon: 'none' });
      return;
    }
    const eventChannel = this.getOpenerEventChannel();
    eventChannel.emit('acceptDataFromOpenedPage', { data: this.data.selectedFood });
    wx.navigateBack();
  },

  // 图片加载失败处理
  onImageError(e) {
    console.warn('图片加载失败', e.detail.errMsg);
    const index = e.currentTarget.dataset.index;
    // 直接在 searchResult 上更新，因为这是当前渲染的列表
    if (this.data.searchResult[index]) {
      this.setData({
        [`searchResult[${index}].imgError`]: true
      });
    }
  },
  
  // 返回
  handleBack() {
    wx.navigateBack();
  }
});
