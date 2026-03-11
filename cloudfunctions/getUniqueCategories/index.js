const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const db = cloud.database();

// 主函数
exports.main = async (event, context) => {
  const { collectionName } = event;

  try {
    // 使用聚合操作的 an-command 来获取不重复的字段值
    const res = await db.collection(collectionName).aggregate()
      .group({
        _id: '$category',
      })
      .end();

    // 提取不重复的分类名称
    const categories = res.list.map(item => item._id).filter(item => item);
    return categories.sort(); // 排序后返回

  } catch (e) {
    console.error(e);
    return [];
  }
};
