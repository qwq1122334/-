// 微信小程序全局对象类型声明
declare interface Window {
  wx?: any;
}

declare const wx: any;

// 微信小程序路由配置
// 注：微信小程序的路由主要通过app.json配置，这里提供组件映射关系
export interface RouteConfig {
  path: string;
  title: string;
  pagePath: string;
}

export const APP_ROUTES: RouteConfig[] = [
  { 
    path: '', 
    title: '首页', 
    pagePath: '/pages/index/index' 
  },
  { 
    path: 'notices', 
    title: '社区通知', 
    pagePath: '/pages/notices/notices' 
  },
  { 
    path: 'hobbies', 
    title: '兴趣小组', 
    pagePath: '/pages/hobbies/hobbies' 
  },
  { 
    path: 'health', 
    title: '健康记录', 
    pagePath: '/pages/health/health' 
  },
  { 
    path: 'settings', 
    title: '设置', 
    pagePath: '/pages/settings/settings' 
  }
];

// 路由工具函数
export function navigateTo(path: string): void {
  const route = APP_ROUTES.find(r => r.path === path);
  if (route) {
    wx.navigateTo({
      url: route.pagePath
    });
  } else {
    console.error(`Route not found: ${path}`);
  }
}