// 云函数入口文件
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 获取所有集合名称
    const collections = await db.listCollections().then(res => res.collections);
    const collectionNames = collections.map(collection => collection.name);
    
    // 检查并创建所需的集合
    const requiredCollections = ['admins', 'notices', 'hobbies', 'socialActivities'];
    
    for (const collectionName of requiredCollections) {
      if (!collectionNames.includes(collectionName)) {
        await db.createCollection(collectionName);
        console.log(`创建集合 ${collectionName} 成功`);
      }
    }
    
    // 如果是第一次运行，初始化超级管理员
    const adminCount = await db.collection('admins').count();
    if (adminCount.total === 0) {
      await db.collection('admins').add({
        data: {
          username: '15594152136',
          password: 'dzpd1122334',
          nickname: '初始管理员',
          role: 'super',
          contact: '18012345678',
          securityQuestion: '您的小学是？',
          securityAnswer: '',
          createTime: Date.now(),
          lastLoginTime: 0
        }
      });
      console.log('初始化超级管理员成功');
    }
    
    return {
      success: true,
      message: '迁移完成'
    };
  } catch (error) {
    console.error('迁移失败', error);
    return {
      success: false,
      message: '迁移失败',
      error: error.message
    };
  }
};
