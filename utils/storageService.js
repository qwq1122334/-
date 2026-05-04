// utils/storageService.js
// 统一存储服务，支持本地存储和云开发双存储架构

class StorageService {
  constructor() {
    this.useCloud = false;
    this.cloudInitialized = false;
    this.initCloud();
  }

  // 初始化云开发
  async initCloud() {
    try {
      // 尝试初始化云开发
      if (wx.cloud) {
        await wx.cloud.init({
          env: 'cloud1-8gg624di28af0742',
          traceUser: true
        });
        this.cloudInitialized = true;
        this.useCloud = true;
        console.log('云开发初始化成功');
      } else {
        console.log('当前环境不支持云开发');
      }
    } catch (error) {
      console.error('云开发初始化失败:', error);
      this.cloudInitialized = false;
      this.useCloud = false;
    }
  }

  // 获取数据库实例
  getDatabase() {
    if (this.cloudInitialized && this.useCloud) {
      return wx.cloud.database();
    }
    return null;
  }

  // 本地存储操作
  setLocal(key, value) {
    try {
      wx.setStorageSync(key, value);
      return true;
    } catch (error) {
      console.error('本地存储失败:', error);
      return false;
    }
  }

  getLocal(key, defaultValue = null) {
    try {
      const value = wx.getStorageSync(key);
      return value !== '' ? value : defaultValue;
    } catch (error) {
      console.error('本地存储读取失败:', error);
      return defaultValue;
    }
  }

  removeLocal(key) {
    try {
      wx.removeStorageSync(key);
      return true;
    } catch (error) {
      console.error('本地存储删除失败:', error);
      return false;
    }
  }

  // 云数据库操作（如果可用）
  async getCloudData(collectionName, query = {}) {
    if (!this.cloudInitialized || !this.useCloud) {
      return null;
    }

    try {
      const db = this.getDatabase();
      if (!db) return null;

      const collection = db.collection(collectionName);
      let dbQuery = collection;

      // 构建查询条件
      if (Object.keys(query).length > 0) {
        dbQuery = collection.where(query);
      }

      const result = await dbQuery.get();
      return result.data;
    } catch (error) {
      console.error('云数据库查询失败:', error);
      return null;
    }
  }

  async addCloudData(collectionName, data) {
    if (!this.cloudInitialized || !this.useCloud) {
      return null;
    }

    try {
      const db = this.getDatabase();
      if (!db) return null;

      const collection = db.collection(collectionName);
      const result = await collection.add({ data });
      return result;
    } catch (error) {
      console.error('云数据库添加失败:', error);
      return null;
    }
  }

  async updateCloudData(collectionName, id, data) {
    if (!this.cloudInitialized || !this.useCloud) {
      return null;
    }

    try {
      const db = this.getDatabase();
      if (!db) return null;

      const collection = db.collection(collectionName);
      const result = await collection.doc(id).update({ data });
      return result;
    } catch (error) {
      console.error('云数据库更新失败:', error);
      return null;
    }
  }

  async deleteCloudData(collectionName, id) {
    if (!this.cloudInitialized || !this.useCloud) {
      return null;
    }

    try {
      const db = this.getDatabase();
      if (!db) return null;

      const collection = db.collection(collectionName);
      const result = await collection.doc(id).remove();
      return result;
    } catch (error) {
      console.error('云数据库删除失败:', error);
      return null;
    }
  }

  // 同步数据到云端
  async syncToCloud(collectionName, localKey) {
    if (!this.cloudInitialized || !this.useCloud) {
      return false;
    }

    try {
      const localData = this.getLocal(localKey, []);
      if (!Array.isArray(localData) || localData.length === 0) {
        return false;
      }

      const db = this.getDatabase();
      if (!db) return false;

      const collection = db.collection(collectionName);

      // 清空云端数据
      const cloudData = await this.getCloudData(collectionName);
      if (cloudData && cloudData.length > 0) {
        for (const item of cloudData) {
          if (item._id) {
            await this.deleteCloudData(collectionName, item._id);
          }
        }
      }

      // 同步本地数据到云端
      for (const item of localData) {
        await this.addCloudData(collectionName, item);
      }

      console.log(`数据同步到云端成功: ${collectionName}`);
      return true;
    } catch (error) {
      console.error('数据同步到云端失败:', error);
      return false;
    }
  }

  // 从云端同步数据到本地
  async syncFromCloud(collectionName, localKey) {
    if (!this.cloudInitialized || !this.useCloud) {
      return false;
    }

    try {
      const cloudData = await this.getCloudData(collectionName);
      if (cloudData && cloudData.length > 0) {
        // 转换云端数据格式，移除 _id 字段
        const localFormatData = cloudData.map(item => {
          const { _id, ...rest } = item;
          return rest;
        });
        this.setLocal(localKey, localFormatData);
        console.log(`从云端同步数据成功: ${collectionName}`);
        return true;
      }
      return false;
    } catch (error) {
      console.error('从云端同步数据失败:', error);
      return false;
    }
  }
}

// 导出单例
const storageService = new StorageService();
module.exports = storageService;