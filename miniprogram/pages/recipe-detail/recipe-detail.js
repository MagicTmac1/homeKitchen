const db = wx.cloud.database();

Page({
  data: {
    recipe: null,
    loading: true,
  },

  onLoad(options) {
    const { id } = options;
    if (id) {
      this.getRecipeDetail(id);
    }
  },

  async getRecipeDetail(id) {
    this.setData({ loading: true });
    try {
      const res = await db.collection('recipes').doc(id).get();
      const recipe = res.data;

      // 根据食材名称，去 foods 集合查询对应的图片
      if (recipe.ingredients && recipe.ingredients.length > 0) {
        const ingredientNames = recipe.ingredients.map(item => item.name);
        const foodRes = await db.collection('foods').where({
          foodName: db.command.in(ingredientNames)
        }).get();

        const foodImageMap = {};
        foodRes.data.forEach(food => {
          foodImageMap[food.foodName] = food.foodImg;
        });

        recipe.ingredients.forEach(item => {
          item.foodImg = foodImageMap[item.name] || '';
        });
      }

      this.setData({ 
        recipe: recipe,
        loading: false 
      });
    } catch (err) {
      console.error('获取菜谱详情失败', err);
      this.setData({ loading: false });
    }
  },

  // 占位函数
  handleEdit() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  },
  handleDelete() {
    wx.showToast({ title: '功能开发中', icon: 'none' });
  }
});
