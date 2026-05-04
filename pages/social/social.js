// social.js
Page({
  data: {
    currentTab: 'friends', // 默认显示亲友连线
    friendsList: [], // 亲友列表
    activities: [], // 活动列表
    showAddFriendModal: false, // 添加亲友弹窗
    newFriendName: '',
    newFriendRelation: '',
    isEditingFriend: false, // 是否正在修改亲友
    editingFriendId: null, // 当前正在修改的亲友ID
    dynamicContent: '', // 动态分享内容
    userDynamics: [], // 用户分享的动态列表
    registeredActivities: [], // 已报名活动ID列表
    showActivityDetail: false, // 活动详情弹窗
    currentActivity: null, // 当前查看的活动
    loading: false, // 加载状态
    tabTransition: false, // 标签切换动画
    pageLoaded: false, // 页面加载状态
    isEditing: false, // 是否处于编辑模式
    editingDynamicId: null, // 当前正在编辑的动态ID
    // 评论相关状态
    showCommentModal: false,
    currentDynamicId: null,
    commentContent: '',
    showCommentsModal: false,
    currentDynamic: null,
    errors: {} // 表单验证错误信息
  },

  // 清除本地存储数据（用于测试）
  clearTestData: function() {
    try {
      wx.removeStorageSync('userDynamics');
      wx.showToast({
        title: '测试数据已清除',
        icon: 'success',
        duration: 2000
      });
      console.log('清除用户动态数据');
      // 重新加载页面
      setTimeout(() => {
        this.onLoad();
      }, 1000);
    } catch (e) {
      console.error('清除数据失败:', e);
      wx.showToast({
        title: '清除失败',
        icon: 'none',
        duration: 2000
      });
    }
  },

  onLoad: function() {
    this.setData({ 
      loading: true,
      errors: {} 
    });
    
    try {
      // 初始化数据
      setTimeout(() => {
        // 从本地存储加载亲友数据
        this.loadFriendsList();
        
        // 初始化活动数据
        this.initActivitiesData();
        
        // 加载已报名活动
        const registeredActivities = wx.getStorageSync('registeredActivities') || [];
        
        // 加载用户动态并确保每个动态项都有comments数组
        let userDynamics = wx.getStorageSync('userDynamics') || [];
        
        // 处理动态数据，确保每个动态项都有必要字段
        userDynamics = userDynamics.map(dynamic => {
          return {
            id: dynamic.id,
            content: dynamic.content,
            createTime: dynamic.createTime,
            likes: dynamic.likes || 0,
            liked: dynamic.liked || false,
            comments: Array.isArray(dynamic.comments) ? dynamic.comments : [], // 确保comments是数组
            commentCount: Array.isArray(dynamic.comments) ? dynamic.comments.length : 0 // 确保commentCount字段存在
          };
        });
        
        // 如果没有动态，创建测试动态
        if (userDynamics.length === 0) {
          const testDynamic = {
            id: Date.now(),
            content: '这是一条测试动态，用于验证评论功能',
            createTime: new Date().toLocaleString(),
            likes: 1,
            liked: false,
            comments: [
              {
                id: Date.now() + 1,
                content: '第一条测试评论内容',
                createTime: new Date().toLocaleString()
              },
              {
                id: Date.now() + 2,
                content: '第二条测试评论内容',
                createTime: new Date().toLocaleString()
              }
            ],
            commentCount: 2
          };
          userDynamics.unshift(testDynamic);
          wx.setStorageSync('userDynamics', userDynamics);
        } else {
          // 对于已有动态，确保每条都有评论，方便测试
          const hasDynamicsWithComments = userDynamics.some(d => Array.isArray(d.comments) && d.comments.length > 0);
          if (!hasDynamicsWithComments) {
            // 为第一条动态添加测试评论
            const firstDynamic = userDynamics[0];
            firstDynamic.comments = [
              {
                id: Date.now() + 100,
                content: '测试评论内容1',
                createTime: new Date().toLocaleString()
              },
              {
                id: Date.now() + 101,
                content: '测试评论内容2',
                createTime: new Date().toLocaleString()
              }
            ];
            firstDynamic.commentCount = 2;
            wx.setStorageSync('userDynamics', userDynamics);
          }
        }
        
        this.setData({ 
          registeredActivities,
          userDynamics,
          loading: false,
          pageLoaded: true
        });
        
        console.log('用户动态加载完成，共', userDynamics.length, '条动态');
        
        // 显示加载完成提示
        wx.showToast({
          title: '加载完成',
          icon: 'success',
          duration: 1000
        });
        
        // 执行功能测试（可选）
        // this.testFriendFunctions();
        // this.testCommentFunctions(); // 测试评论功能
      }, 800);
    } catch (e) {
      console.error('页面加载失败:', e);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },
  
  // 从本地存储加载亲友列表
  loadFriendsList: function() {
    try {
      // 显示加载提示
      wx.showLoading({
        title: '加载中...',
        mask: true
      });
      
      // 从本地存储读取亲友列表
      const friendsData = wx.getStorageSync('friendsList');
      
      // 验证数据格式
      if (Array.isArray(friendsData) && friendsData.length > 0) {
        // 数据整理和验证
        const validFriendsList = friendsData.map(friend => {
          // 确保每个亲友对象包含必要字段
          return {
            id: friend.id || Date.now() + Math.random(),
            name: friend.name || '未命名',
            relation: friend.relation || '未知关系',
            lastContact: friend.lastContact || new Date().toLocaleString(),
            avatar: friend.avatar || '/images/default_avatar.svg',
            createdAt: friend.createdAt || new Date().toISOString()
          };
        });
        
        // 更新数据，并按最后联系时间排序
        this.setData({
          friendsList: validFriendsList.sort((a, b) => 
            new Date(b.lastContact) - new Date(a.lastContact)
          )
        });
        
        console.log('亲友列表加载成功，共', validFriendsList.length, '位亲友');
      } else {
        // 如果没有数据或格式不正确，初始化示例数据
        this.initSampleFriendsList();
      }
    } catch (e) {
      console.error('读取亲友列表失败:', e);
      wx.showToast({
        title: '数据加载失败',
        icon: 'none',
        duration: 2000
      });
    } finally {
      // 隐藏加载提示
      wx.hideLoading();
    }
  },
  
  // 初始化示例亲友数据
  initSampleFriendsList: function() {
    const sampleFriends = [
      {
        id: Date.now() + 1,
        name: '张小明',
        relation: '儿子',
        lastContact: new Date(Date.now() - 86400000).toLocaleString(), // 昨天
        avatar: '/images/default_avatar.svg',
        createdAt: new Date().toISOString()
      },
      {
        id: Date.now() + 2,
        name: '李华',
        relation: '女儿',
        lastContact: new Date(Date.now() - 172800000).toLocaleString(), // 前天
        avatar: '/images/default_avatar.svg',
        createdAt: new Date().toISOString()
      }
    ];
    
    this.setData({
      friendsList: sampleFriends
    });
    
    // 保存示例数据到本地存储
    try {
      wx.setStorageSync('friendsList', sampleFriends);
    } catch (e) {
      console.error('保存示例数据失败:', e);
    }
  },
  
  // 初始化活动数据 - 从管理员端管理的socialActivities本地存储中加载
  initActivitiesData: function() {
    try {
      // 从管理员端管理的socialActivities本地存储中加载活动数据
      let activities = wx.getStorageSync('socialActivities') || [];
      
      // 转换管理员端活动数据为用户端所需的格式
      activities = activities.map(activity => ({
        id: activity.id,
        title: activity.title,
        organizer: '社区服务中心', // 默认主办方
        date: this.formatDateTime(activity.time),
        location: activity.location,
        participants: activity.currentParticipants || 0,
        image: '/images/default_avatar.svg' // 默认图片
      }));
      
      // 如果没有活动数据，显示提示
      if (activities.length === 0) {
        console.log('当前没有活动数据');
      }
      
      this.setData({ activities: activities });
      console.log('活动数据初始化完成，共', activities.length, '个活动');
    } catch (e) {
      console.error('初始化活动数据失败:', e);
      this.setData({ activities: [] });
      console.log('活动数据初始化完成（异常情况），暂无活动数据');
    }
  },
  
  // 查看动态功能
  viewFriendDynamics: function(e) {
    const friendId = e.currentTarget.dataset.id;
    const friend = this.data.friendsList.find(f => f.id === friendId);
    
    if (friend) {
      wx.showToast({
        title: '查看' + friend.name + '的动态',
        icon: 'none'
      });
      // 实际应用中可以跳转到动态详情页面或过滤显示该亲友的动态
    }
  },

  // 切换标签
  switchTab: function(e) {
    const tab = e.currentTarget.dataset.tab;
    // 添加标签切换动画
    this.setData({
      currentTab: tab,
      tabTransition: true
    });
    
    // 短暂延迟后重置过渡状态
    setTimeout(() => {
      this.setData({ tabTransition: false });
    }, 300);
  },

  // 显示添加亲友弹窗
  showAddFriendModal: function() {
    // 重置表单状态
    this.setData({
      showAddFriendModal: true,
      newFriendName: '',
      newFriendRelation: '',
      isEditingFriend: false,
      editingFriendId: null,
      errors: {}
    });
  },
  
  // 测试评论功能
  testCommentFunctions: function() {
    console.log('开始测试评论功能...');
    
    // 创建测试动态（如果没有的话）
    if (this.data.userDynamics.length === 0) {
      const testDynamic = {
        id: Date.now(),
        content: '测试动态，用于验证评论功能',
        createTime: new Date().toLocaleString(),
        likes: 0,
        liked: false,
        comments: []
      };
      
      let userDynamics = [testDynamic, ...this.data.userDynamics];
      this.setData({ userDynamics });
      wx.setStorageSync('userDynamics', userDynamics);
      console.log('已创建测试动态');
    }
    
    // 模拟添加评论
    setTimeout(() => {
      const dynamicId = this.data.userDynamics[0].id;
      this.data.currentDynamicId = dynamicId;
      this.data.commentContent = '这是一条测试评论';
      this.submitComment();
      
      console.log('评论功能测试完成，请检查评论是否正确显示');
    }, 1000);
  },
  
  // 测试功能，验证各项功能是否正常工作
  testFriendFunctions: function() {
    const testResults = {
      dataLoadSuccessful: false,
      storageWorking: false,
      addFunction: false,
      editFunction: false,
      deleteFunction: false
    };
    
    try {
      // 1. 测试数据加载
      const friendsData = wx.getStorageSync('friendsList');
      testResults.dataLoadSuccessful = Array.isArray(friendsData);
      
      // 2. 测试本地存储功能
      const testKey = 'test_friend_storage_' + Date.now();
      wx.setStorageSync(testKey, { test: 'success' });
      const testData = wx.getStorageSync(testKey);
      wx.removeStorageSync(testKey);
      testResults.storageWorking = testData && testData.test === 'success';
      
      // 3. 测试添加功能（准备测试数据）
      const testFriend = {
        id: Date.now() + 9999,
        name: '测试用户',
        relation: '测试关系',
        lastContact: new Date().toLocaleString(),
        avatar: '/images/default_avatar.svg',
        createdAt: new Date().toISOString()
      };
      
      // 显示测试结果
      wx.showModal({
        title: '功能测试',
        content: `数据加载功能: ${testResults.dataLoadSuccessful ? '正常' : '异常'}\n` +
                 `本地存储功能: ${testResults.storageWorking ? '正常' : '异常'}\n` +
                 `\n建议：\n1. 添加亲友时填写有效的姓名和关系\n` +
                 `2. 编辑亲友时确保该亲友信息存在\n` +
                 `3. 删除亲友前确认操作`,
        showCancel: false,
        confirmText: '了解'
      });
      
      return true;
    } catch (e) {
      console.error('功能测试失败:', e);
      wx.showToast({
        title: '测试过程中出现错误',
        icon: 'none',
        duration: 2000
      });
      return false;
    }
  },

  // 关闭添加亲友弹窗
  closeAddFriendModal: function() {
    this.setData({ 
      showAddFriendModal: false,
      newFriendName: '',
      newFriendRelation: '',
      isEditingFriend: false,
      editingFriendId: null,
      errors: {}
    });
  },

  // 输入框获得焦点
  onInputFocus: function(e) {
    const { field } = e.currentTarget.dataset;
    if (field && this.data.errors[field]) {
      // 清除对应字段的错误信息
      const newErrors = { ...this.data.errors };
      delete newErrors[field];
      this.setData({ errors: newErrors });
    }
  },

  // 输入框失去焦点
  onInputBlur: function(e) {
    const { field } = e.currentTarget.dataset;
    this.validateField(field);
  },

  // 验证单个字段
  validateField: function(field) {
    const errors = { ...this.data.errors };
    let isValid = true;

    if (field === 'name') {
      const name = this.data.newFriendName.trim();
      if (!name) {
        errors.name = '请输入姓名';
        isValid = false;
      } else if (name.length > 10) {
        errors.name = '姓名不能超过10个字符';
        isValid = false;
      }
    } else if (field === 'relation') {
      const relation = this.data.newFriendRelation.trim();
      if (!relation) {
        errors.relation = '请输入关系';
        isValid = false;
      } else if (relation.length > 20) {
        errors.relation = '关系描述不能超过20个字符';
        isValid = false;
      }
    }

    if (!isValid) {
      this.setData({ errors });
    } else if (errors[field]) {
      delete errors[field];
      this.setData({ errors });
    }

    return isValid;
  },

  // 验证所有表单字段
  validateForm: function() {
    let isValid = true;
    const errors = {};

    const name = this.data.newFriendName.trim();
    if (!name) {
      errors.name = '请输入姓名';
      isValid = false;
    } else if (name.length > 10) {
      errors.name = '姓名不能超过10个字符';
      isValid = false;
    }

    const relation = this.data.newFriendRelation.trim();
    if (!relation) {
      errors.relation = '请输入关系';
      isValid = false;
    } else if (relation.length > 20) {
      errors.relation = '关系描述不能超过20个字符';
      isValid = false;
    }

    this.setData({ errors });
    return isValid;
  },

  // 输入亲友姓名
  onNameInput: function(e) {
    const value = e.detail.value;
    this.setData({ newFriendName: value });
    
    // 实时验证，清除错误信息
    if (this.data.errors.name) {
      const newErrors = { ...this.data.errors };
      delete newErrors.name;
      this.setData({ errors: newErrors });
    }
  },

  // 输入亲友关系
  onRelationInput: function(e) {
    const value = e.detail.value;
    this.setData({ newFriendRelation: value });
    
    // 实时验证，清除错误信息
    if (this.data.errors.relation) {
      const newErrors = { ...this.data.errors };
      delete newErrors.relation;
      this.setData({ errors: newErrors });
    }
  },

  // 修改亲友
  editFriend: function(e) {
    const friendId = e.currentTarget.dataset.id;
    const friend = this.data.friendsList.find(f => f.id === friendId);
    
    if (friend) {
      this.setData({
        isEditingFriend: true,
        editingFriendId: friendId,
        newFriendName: friend.name,
        newFriendRelation: friend.relation,
        errors: {},
        showAddFriendModal: true
      });
      
      // 显示编辑提示
      wx.showToast({
        title: '正在编辑亲友信息',
        icon: 'none',
        duration: 1500
      });
    } else {
      wx.showToast({
        title: '未找到该亲友信息',
        icon: 'none',
        duration: 2000
      });
    }
  },
  
  // 删除亲友
  deleteFriend: function(e) {
    const friendId = e.currentTarget.dataset.id;
    const friend = this.data.friendsList.find(f => f.id === friendId);
    
    if (!friend) {
      wx.showToast({
        title: '未找到该亲友信息',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    wx.showModal({
      title: '确认删除',
      content: `确定要删除亲友「${friend.name}」吗？`,
      confirmColor: '#ff4d4f',
      cancelText: '取消',
      confirmText: '删除',
      success: (res) => {
        if (res.confirm) {
          // 显示加载提示
          wx.showLoading({
            title: '正在删除...',
            mask: true
          });
          
          // 使用setTimeout模拟异步操作，提升用户体验
          setTimeout(() => {
            let updatedFriends = this.data.friendsList.filter(f => f.id !== friendId);
            try {
              wx.setStorageSync('friendsList', updatedFriends);
              this.setData({
                friendsList: updatedFriends,
                loading: false
              });
              
              wx.hideLoading();
              wx.showToast({
                title: '删除成功',
                icon: 'success',
                duration: 1500
              });
            } catch (e) {
              console.error('删除亲友失败:', e);
              wx.hideLoading();
              this.setData({ loading: false });
              wx.showToast({
                title: '删除失败，请重试',
                icon: 'none',
                duration: 2000
              });
            }
          }, 500);
        }
      }
    });
  },
  
  // 添加/编辑亲友
  addFriend: function() {
    // 使用表单验证
    if (!this.validateForm()) {
      wx.showToast({ 
        title: '请检查输入信息', 
        icon: 'none',
        duration: 2000
      });
      return;
    }

    const { friendsList, isEditingFriend, editingFriendId } = this.data;
    const name = this.data.newFriendName.trim();
    const relation = this.data.newFriendRelation.trim();

    // 显示加载提示
    wx.showLoading({
      title: isEditingFriend ? '正在修改...' : '正在添加...',
      mask: true
    });
    
    // 模拟异步操作，提升用户体验
    setTimeout(() => {
      let updatedFriends = [...friendsList];
      
      if (isEditingFriend && editingFriendId) {
        // 编辑模式：更新现有亲友信息
        const friendIndex = friendsList.findIndex(f => f.id === editingFriendId);
        
        if (friendIndex !== -1) {
          // 检查是否与其他亲友信息重复
          const isDuplicate = friendsList.some((friend, index) => 
            index !== friendIndex && friend.name === name && friend.relation === relation
          );
          
          if (isDuplicate) {
            wx.hideLoading();
            wx.showToast({ 
              title: '该亲友信息已存在', 
              icon: 'none',
              duration: 2000
            });
            return;
          }
          
          // 更新亲友信息
          updatedFriends[friendIndex] = {
            ...friendsList[friendIndex],
            name: name,
            relation: relation,
            lastContact: new Date().toLocaleString() // 更新最后联系时间
          };
        } else {
          wx.hideLoading();
          wx.showToast({ 
            title: '未找到该亲友信息', 
            icon: 'none',
            duration: 2000
          });
          return;
        }
      } else {
        // 添加模式：创建新亲友
        // 检查是否已存在相同姓名和关系的亲友
        const isExists = friendsList.some(friend => 
          friend.name === name && friend.relation === relation
        );
        
        if (isExists) {
          wx.hideLoading();
          wx.showToast({ 
            title: '该亲友信息已存在', 
            icon: 'none',
            duration: 2000
          });
          return;
        }
        
        // 创建新亲友
        const newFriend = {
          id: Date.now(),
          name: name,
          relation: relation,
          lastContact: new Date().toLocaleString(),
          avatar: '/images/default_avatar.svg',
          createdAt: new Date().toISOString()
        };
        
        updatedFriends.push(newFriend);
      }

      // 保存到本地存储
      try {
        wx.setStorageSync('friendsList', updatedFriends);
        
        // 更新界面数据
        this.setData({
          friendsList: updatedFriends,
          showAddFriendModal: false,
          newFriendName: '',
          newFriendRelation: '',
          isEditingFriend: false,
          editingFriendId: null,
          errors: {}
        });

        wx.hideLoading();
        wx.showToast({ 
          title: isEditingFriend ? '修改成功' : '添加亲友成功',
          icon: 'success',
          duration: 1500
        });
      } catch (e) {
        console.error('保存亲友信息失败:', e);
        wx.hideLoading();
        wx.showToast({ 
          title: '保存失败，请重试', 
          icon: 'none',
          duration: 2000
        });
      }
    }, 600);
  },



  // 分享动态（只支持文字信息）
  shareDynamic: function() {
    const content = this.data.dynamicContent.trim();
    
    if (!content) {
      wx.showToast({
        title: '请输入动态内容',
        icon: 'none'
      });
      return;
    }
    
    // 创建新动态（只包含文字内容）
    const newDynamic = {
      id: Date.now(),
      content: content,
      createTime: new Date().toLocaleString(),
      likes: 0,
      comments: [],
      liked: false // 标记当前用户是否点赞
    };
    
    // 添加到动态列表并保存到本地
    let userDynamics = this.data.userDynamics || [];
    userDynamics.unshift(newDynamic);
    
    this.setData({ 
      userDynamics: userDynamics,
      dynamicContent: ''
    });
    
    // 保存到本地存储
    try {
      wx.setStorageSync('userDynamics', userDynamics);
      console.log('动态分享成功，动态总数:', userDynamics.length);
    } catch (e) {
      console.error('保存动态到本地存储失败:', e);
    }
    
    wx.showToast({ 
      title: '动态发布成功',
      icon: 'success'
    });
  },

  // 动态内容输入
  onDynamicInput: function(e) {
    this.setData({ dynamicContent: e.detail.value });
  },
  
  // 删除动态
  deleteDynamic: function(e) {
    const dynamicId = e.currentTarget.dataset.id;
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条动态吗？',
      success: (res) => {
        if (res.confirm) {
          // 从列表中删除动态
          let userDynamics = this.data.userDynamics.filter(dynamic => dynamic.id !== dynamicId);
          this.setData({ userDynamics: userDynamics });
          
          // 更新本地存储
          wx.setStorageSync('userDynamics', userDynamics);
          
          wx.showToast({ 
            title: '删除成功',
            icon: 'success'
          });
        }
      }
    });
  },
  
  // 开始修改动态
  startEditDynamic: function(e) {
    const dynamicId = e.currentTarget.dataset.id;
    const dynamic = this.data.userDynamics.find(d => d.id === dynamicId);
    
    if (dynamic) {
      // 设置修改模式和当前要修改的动态
      this.setData({
        editingDynamicId: dynamicId,
        dynamicContent: dynamic.content,
        isEditing: true
      });
      
      // 滚动到输入框位置
      setTimeout(() => {
        wx.pageScrollTo({
          selector: '.dynamic-input-area',
          duration: 300
        });
      }, 100);
    }
  },
  
  // 保存修改的动态
  saveEditDynamic: function() {
    const content = this.data.dynamicContent.trim();
    
    if (!content) {
      wx.showToast({
        title: '动态内容不能为空',
        icon: 'none'
      });
      return;
    }
    
    // 更新动态内容
    let userDynamics = this.data.userDynamics.map(dynamic => {
      if (dynamic.id === this.data.editingDynamicId) {
        return {
          ...dynamic,
          content: content,
          createTime: new Date().toLocaleString() // 更新修改时间
        };
      }
      return dynamic;
    });
    
    this.setData({
      userDynamics: userDynamics,
      dynamicContent: '',
      isEditing: false,
      editingDynamicId: null
    });
    
    // 更新本地存储
    wx.setStorageSync('userDynamics', userDynamics);
    
    wx.showToast({ 
      title: '修改成功',
      icon: 'success'
    });
  },
  
  // 取消修改
  cancelEditDynamic: function() {
    this.setData({
      dynamicContent: '',
      isEditing: false,
      editingDynamicId: null
    });
  },
  
  // 点赞/取消点赞
  toggleLike: function(e) {
    const dynamicId = e.currentTarget.dataset.id;
    
    // 更新动态列表
    let userDynamics = this.data.userDynamics.map(dynamic => {
      if (dynamic.id === dynamicId) {
        const newLiked = !dynamic.liked;
        return {
          ...dynamic,
          liked: newLiked,
          likes: newLiked ? dynamic.likes + 1 : dynamic.likes - 1
        };
      }
      return dynamic;
    });
    
    this.setData({ userDynamics: userDynamics });
    
    // 更新本地存储
    wx.setStorageSync('userDynamics', userDynamics);
  },
  
  // 显示评论输入框
  showCommentInput: function(e) {
    const dynamicId = e.currentTarget.dataset.id;
    
    this.setData({
      showCommentModal: true,
      currentDynamicId: dynamicId,
      commentContent: ''
    });
    
    console.log('打开评论输入框，动态ID:', dynamicId);
  },
  
  // 输入评论内容
  onCommentInput: function(e) {
    this.setData({ commentContent: e.detail.value });
  },
  
  // 提交评论
  submitComment: function() {
    const content = this.data.commentContent.trim();
    console.log('提交评论开始，动态ID:', this.data.currentDynamicId, '评论内容:', content,
                '编辑模式:', this.data.editMode, '编辑评论ID:', this.data.editingCommentId,
                '当前动态数据:', JSON.stringify(this.data.currentDynamic));
    
    if (!content) {
      wx.showToast({
        title: '评论内容不能为空',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    // 检查是否有有效的动态ID
    if (!this.data.currentDynamicId) {
      wx.showToast({
        title: '评论失败，请重试',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    // 创建新评论对象或更新现有评论
    let userDynamics = this.data.userDynamics.map(dynamic => {
      if (dynamic.id === this.data.currentDynamicId) {
        // 确保comments字段是数组
        let comments = Array.isArray(dynamic.comments) ? [...dynamic.comments] : [];
        
        if (this.data.editMode && this.data.editingCommentId) {
          // 编辑现有评论
          comments = comments.map(comment => {
            if (comment.id === this.data.editingCommentId) {
              return {
                ...comment,
                content: content,
                updateTime: new Date().toLocaleString() // 添加更新时间
              };
            }
            return comment;
          });
        } else {
          // 创建新评论对象，确保所有必要字段都存在
          const newComment = {
            id: Date.now(),
            content: content,
            createTime: new Date().toLocaleString()
          };
          comments.push(newComment);
          console.log('添加新评论:', newComment);
        }
        
        // 创建新的动态对象，确保数据更新触发UI变化
        return {
          ...dynamic,
          comments: comments,
          commentCount: comments.length, // 确保评论计数准确
          likes: dynamic.likes || 0,
          liked: dynamic.liked || false
        };
      }
      return dynamic;
    });
    
    // 先保存到本地存储，确保数据持久化
    try {
      wx.setStorageSync('userDynamics', userDynamics);
      console.log('已更新本地存储中的评论数据');
    } catch (e) {
      console.error('更新本地存储失败:', e);
    }
    
    // 更新currentDynamic对象，确保评论弹窗中显示最新内容
    const updatedDynamic = userDynamics.find(d => d.id === this.data.currentDynamicId);
    
    // 创建全新对象确保引用更新，强制UI刷新
    // 确保comments是数组，避免空引用错误
    const newDynamic = {
      ...updatedDynamic,
      comments: Array.isArray(updatedDynamic.comments) ? [...updatedDynamic.comments] : [],
      commentCount: updatedDynamic.comments ? updatedDynamic.comments.length : 0
    };
    
    // 更新页面数据
    const updateData = {
      userDynamics: [...userDynamics], // 深拷贝避免引用问题
      currentDynamic: { ...newDynamic } // 再次深拷贝确保完全独立
    };
    
    // 重置编辑模式和评论内容
    if (this.data.editMode) {
      updateData.editMode = false;
      updateData.editingCommentId = null;
    }
    updateData.commentContent = '';
    
    // 直接更新数据，不使用延迟，确保UI立即更新
    this.setData(updateData);
    
    // 显示成功提示
    wx.showToast({
      title: this.data.editMode ? '评论已更新' : '评论已发送',
      icon: 'success',
      duration: 2000
    });
    
    console.log('评论提交成功，评论数:', newDynamic.commentCount);
  },
  
  // 查看评论详情 - 优化版
  viewComments: function(e) {
    // 获取动态ID，支持多种数据属性名
    const dynamicId = e.currentTarget.dataset.id || e.currentTarget.dataset.dynamicId;
    console.log('查看评论详情，动态ID:', dynamicId);
    
    if (!dynamicId) {
      console.error('动态ID无效');
      wx.showToast({
        title: '参数错误',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    try {
      // 合并页面数据和本地存储，优先使用页面上的数据
      let userDynamics = [...this.data.userDynamics];
      
      // 如果页面数据为空，从本地存储获取
      if (userDynamics.length === 0) {
        userDynamics = wx.getStorageSync('userDynamics') || [];
      }
      
      const dynamic = userDynamics.find(d => d.id === dynamicId);
      
      if (dynamic) {
        // 确保评论数据的完整性和格式正确
        const dynamicWithComments = {
          ...dynamic,
          // 确保comments是有效数组
          comments: (Array.isArray(dynamic.comments) ? dynamic.comments : [])
            // 过滤无效评论并确保每个评论对象有必要字段
            .filter(comment => comment && typeof comment === 'object')
            .map(comment => ({
              id: comment.id || `comment-${dynamicId}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              content: comment.content || '',
              createTime: comment.createTime || new Date().toLocaleString()
            })),
          // 确保评论数量与实际评论数一致
          commentCount: Array.isArray(dynamic.comments) ? dynamic.comments.filter(c => c && c.content).length : 0
        };
        
        // 直接设置数据，显示评论弹窗
        this.setData({
          showCommentsModal: true,
          currentDynamic: dynamicWithComments,
          currentDynamicId: dynamicId,
          commentContent: '',
          editMode: false,
          editingCommentId: null
        });
        
        console.log('查看评论详情成功，动态ID:', dynamicId, 
                    '评论数:', dynamicWithComments.comments.length);
        
      } else {
        console.error('未找到对应的动态数据');
        wx.showToast({
          title: '获取评论失败',
          icon: 'none',
          duration: 2000
        });
      }
    } catch (error) {
      console.error('查看评论详情时发生错误:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },
  
  // 关闭评论输入弹窗
  closeCommentModal: function() {
    this.setData({
      showCommentModal: false,
      commentContent: ''
    });
  },
  
  // 关闭评论详情弹窗
  closeCommentsModal: function() {
    this.setData({
      showCommentsModal: false,
      currentDynamic: null
    });
  },

  // 报名活动
  signupForActivity: function(e) {
    const activityId = e.currentTarget.dataset.id;
    let registeredActivities = this.data.registeredActivities;
    const activity = this.data.activities.find(a => a.id === activityId);
    
    wx.showModal({
      title: '确认报名',
      content: `确定要报名参加"${activity.title}"吗？`,
      confirmText: '确认报名',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          // 检查是否已报名
          if (registeredActivities.includes(activityId)) {
            wx.showToast({ 
              title: '您已报名该活动', 
              icon: 'none',
              duration: 2000
            });
            return;
          }
          
          this.setData({ loading: true });
          
          // 模拟异步操作
          setTimeout(() => {
            // 添加到已报名列表
            registeredActivities.push(activityId);
            
            // 更新界面
            this.setData({ 
              registeredActivities,
              loading: false
            });
            
            // 保存到本地存储
            wx.setStorageSync('registeredActivities', registeredActivities);
            
            wx.showToast({ 
              title: '报名成功！',
              icon: 'success'
            });
            
            // 模拟报名成功后的提示
            setTimeout(() => {
              wx.showModal({
                title: '报名成功',
                content: '您已成功报名该活动，我们将在活动开始前提醒您',
                showCancel: false
              });
            }, 800);
          }, 600);
        }
      }
    });
  },

  // 查看活动详情
  viewActivityDetail: function(e) {
    const activityId = e.currentTarget.dataset.id;
    const activity = this.data.activities.find(act => act.id === activityId);
    
    if (activity) {
      this.setData({
        showActivityDetail: true,
        currentActivity: activity
      });
    }
  },

  // 关闭活动详情
  closeActivityDetail: function() {
    this.setData({
      showActivityDetail: false,
      currentActivity: null
    });
  },
  
  // 删除评论
  deleteComment: function(e) {
    const commentId = e.currentTarget.dataset.commentId;
    const dynamicId = e.currentTarget.dataset.dynamicId;
    
    console.log('删除评论，评论ID:', commentId, '动态ID:', dynamicId);
    
    wx.showModal({
      title: '确认删除',
      content: '确定要删除这条评论吗？',
      success: (res) => {
        if (res.confirm) {
          // 更新动态列表中的评论
          let userDynamics = this.data.userDynamics.map(dynamic => {
            if (dynamic.id === dynamicId) {
              // 过滤掉要删除的评论
              const updatedComments = Array.isArray(dynamic.comments) 
                ? dynamic.comments.filter(comment => comment.id !== commentId)
                : [];
              return {
                ...dynamic,
                comments: updatedComments,
                commentCount: updatedComments.length
              };
            }
            return dynamic;
          });
          
          // 更新currentDynamic
          const updateData = {
            userDynamics: userDynamics
          };
          
          // 如果当前正在查看该动态的评论详情
          if (this.data.showCommentsModal && this.data.currentDynamicId === dynamicId) {
            const updatedDynamic = userDynamics.find(d => d.id === dynamicId);
            if (updatedDynamic) {
              // 使用深拷贝创建全新的currentDynamic对象，确保触发UI更新
              updateData.currentDynamic = JSON.parse(JSON.stringify(updatedDynamic));
            }
          }
          
          // 设置数据更新
          this.setData(updateData);
          
          // 更新本地存储
          try {
            wx.setStorageSync('userDynamics', userDynamics);
            wx.showToast({
              title: '删除成功',
              icon: 'success',
              duration: 2000
            });
          } catch (e) {
            console.error('删除评论失败:', e);
            wx.showToast({
              title: '删除失败，请重试',
              icon: 'none',
              duration: 2000
            });
          }
        }
      }
    });
  },
  
  // 修改评论
  editComment: function(e) {
    const commentId = e.currentTarget.dataset.commentId;
    const dynamicId = e.currentTarget.dataset.dynamicId;
    
    console.log('修改评论，评论ID:', commentId, '动态ID:', dynamicId);
    
    // 查找要修改的评论
    const dynamic = this.data.userDynamics.find(d => d.id === dynamicId);
    if (!dynamic || !Array.isArray(dynamic.comments)) {
      wx.showToast({
        title: '未找到评论信息',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    const comment = dynamic.comments.find(c => c.id === commentId);
    if (!comment) {
      wx.showToast({
        title: '评论不存在',
        icon: 'none',
        duration: 2000
      });
      return;
    }
    
    // 设置编辑模式
    this.setData({
      showCommentModal: true,
      currentDynamicId: dynamicId,
      commentContent: comment.content,
      editingCommentId: commentId, // 记录正在编辑的评论ID
      editMode: true // 设置编辑模式标志
    });
  },
  
  // 格式化日期时间
  formatDateTime: function(timestamp) {
    const date = new Date(timestamp);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  }

});