const db = wx.cloud.database();

Page({
  data: {
    title: '',
    cover: '',
    tags: ['早餐', '午餐', '晚餐', '甜点', '饮品', '小吃'],
    selectedTags: [],
    ingredients: [],
    steps: [],
    showQuantityModal: false,
    currentFood: null,
    currentQuantity: '',
    currentUnit: ''
  },

  // 处理输入
  handleInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [field]: e.detail.value });
  },

  // 选择标签
  toggleTag(e) {
    const tag = e.currentTarget.dataset.tag;
    const selectedTags = this.data.selectedTags;
    const index = selectedTags.indexOf(tag);
    if (index > -1) {
      selectedTags.splice(index, 1);
    } else {
      selectedTags.push(tag);
    }
    this.setData({ selectedTags });
  },

  // 上传封面
  uploadCover() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: res => {
        this.setData({ cover: res.tempFiles[0].tempFilePath });
      },
    });
  },

  // 动态表单相关方法 (食材、步骤)
  handleDynamicInput(e) {
    const { type, index, field } = e.currentTarget.dataset;
    const list = this.data[type];
    list[index][field] = e.detail.value;
    this.setData({ [type]: list });
  },

  addDynamicItem(e) {
    const type = e.currentTarget.dataset.type;
    if (type === 'ingredients') {
      this.setData({ ingredients: [...this.data.ingredients, { name: '', amount: '' }] });
    } else if (type === 'steps') {
      this.setData({ steps: [...this.data.steps, { text: '', img: '' }] });
    }
  },

  removeDynamicItem(e) {
    const { type, index } = e.currentTarget.dataset;
    const list = this.data[type];
    if (list.length > 1) {
      list.splice(index, 1);
      this.setData({ [type]: list });
    }
  },

  // 跳转到选择食材页
  navigateToAddFood() {
    wx.navigateTo({
      url: '/pages/select-food/select-food',
      events: {
        acceptDataFromOpenedPage: (res) => {
          this.setData({
            showQuantityModal: true,
            currentFood: res.data,
            currentUnit: res.data.defaultUnit[0] || 'g' // 默认单位
          });
        },
      }
    });
  },

  // --- 用量弹窗方法 ---
  closeQuantityModal() {
    this.setData({ 
      showQuantityModal: false,
      currentFood: null,
      currentQuantity: '',
      currentUnit: ''
    });
  },

  selectUnit(e) {
    this.setData({ currentUnit: e.currentTarget.dataset.unit });
  },

  confirmIngredient() {
    const { currentFood, currentQuantity, currentUnit } = this.data;
    if (!currentQuantity) {
      wx.showToast({ title: '请输入用量', icon: 'none' });
      return;
    }
    const newIngredient = {
      name: currentFood.foodName,
      amount: `${currentQuantity}${currentUnit}`
    };
    this.setData({
      ingredients: [...this.data.ingredients, newIngredient]
    });
    this.closeQuantityModal();
  },

  uploadStepImage(e) {
    const index = e.currentTarget.dataset.index;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      success: res => {
        const path = res.tempFiles[0].tempFilePath;
        const steps = this.data.steps;
        steps[index].img = path;
        this.setData({ steps });
      }
    })
  },

  // 取消
  handleCancel() {
    wx.navigateBack();
  },

  // 保存
  async handleSave() {
    if (!this.data.title || !this.data.title.trim()) {
      wx.showToast({
        title: '请输入菜品名称',
        icon: 'none'
      });
      return;
    }

    wx.showLoading({ title: '保存中...' });

    try {
      // 1. 上传图片
      const coverFileID = await this.uploadFile(this.data.cover);
      const stepsWithImg = await Promise.all(this.data.steps.map(async step => ({
        ...step,
        img: step.img ? await this.uploadFile(step.img) : ''
      })));

      // 2. 组装数据
      const recipeData = {
        title: this.data.title,
        cover: coverFileID,
        tags: this.data.selectedTags,
        ingredients: this.data.ingredients,
        steps: stepsWithImg,
        createTime: db.serverDate()
      };

      // 3. 写入数据库
      await db.collection('recipes').add({ data: recipeData });

      wx.hideLoading();
      wx.showToast({ title: '保存成功', icon: 'success' });
      setTimeout(() => wx.navigateBack(), 1500);

    } catch (err) {
      wx.hideLoading();
      wx.showToast({ title: '保存失败', icon: 'none' });
      console.error(err);
    }
  },

  // 上传单个文件的封装
  uploadFile(filePath) {
    if (!filePath) return Promise.resolve('');
    const cloudPath = `recipes/${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    return wx.cloud.uploadFile({
      cloudPath,
      filePath,
    }).then(res => res.fileID);
  }
});
