const db = wx.cloud.database();

Page({
  data: {
    recipes: [],
    loading: true,
    tags: ["全部"],
    selectedTag: "全部",
    layoutColumns: 2 // 默认2列
  },

  onShow() {
    this.getRecipeList();
    // 读取用户布局偏好
    const savedLayout = wx.getStorageSync('kitchenLayoutColumns');
    if (savedLayout) {
      this.setData({ layoutColumns: savedLayout });
    }
  },

  async getRecipeList() {
    this.setData({ loading: true });
    try {
      const res = await db.collection('recipes').orderBy('createTime', 'desc').get();
      // 提取所有不重复的标签
      const tags = ["全部", ...new Set(res.data.flatMap(r => r.tags || []))];
      
      this.setData({
        allRecipes: res.data, // 存储所有菜谱
        tags: tags,
        loading: false
      });
      this.applyFilters();
    } catch (err) {
      console.error('获取菜谱列表失败', err);
      this.setData({ loading: false });
    }
  },

  applyFilters() {
    const { allRecipes, selectedTag } = this.data;
    if (selectedTag === "全部") {
      this.setData({ recipes: allRecipes });
    } else {
      const filteredRecipes = allRecipes.filter(r => (r.tags || []).includes(selectedTag));
      this.setData({ recipes: filteredRecipes });
    }
  },

  onTagChange(e) {
    this.setData({
      selectedTag: this.data.tags[e.detail.value]
    });
    this.applyFilters();
  },

  changeLayout() {
    const layouts = [2, 3];
    const itemList = layouts.map(n => `${n}×${n} 排列`);
    wx.showActionSheet({
      itemList: itemList,
      success: res => {
        const newLayout = layouts[res.tapIndex];
        this.setData({ layoutColumns: newLayout });
        wx.setStorageSync('kitchenLayoutColumns', newLayout);
      }
    });
  },

  addRecipe() {
    wx.navigateTo({
      url: '/pages/add-recipe/add-recipe'
    })
  },

  navigateToDetail(e) {
    const { id } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/recipe-detail/recipe-detail?id=${id}`
    });
  }
});


