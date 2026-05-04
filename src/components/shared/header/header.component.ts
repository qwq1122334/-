// 微信小程序头部组件

// 为微信小程序API添加类型声明
declare function getCurrentPages(): Array<{
  route: string;
  [key: string]: any;
}>;

declare const wx: any;

// 定义页面路由配置接口
interface RouteConfig {
  path: string;
  title?: string | (() => string);
}

// 模拟路由配置
const routerConfig: RouteConfig[] = [
  { path: 'home', title: '首页' },
  { path: 'hobbies', title: '兴趣爱好' },
  { path: 'notices', title: '社区公告' },
  { path: 'settings', title: '设置' },
  { path: 'health', title: '健康管理' }
];

export class HeaderComponent {
  // 使用普通变量替代Angular的signal
  private _showBackButton = false;
  private _pageTitle = '社区智慧养老';

  // 微信小程序页面初始化方法
  onLoad(options?: Record<string, any>) {
    // 初始化时检查是否是首页
    let currentPage: { route?: string } | undefined;
    let pagePath = '';
    
    try {
      const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : [];
      currentPage = pages.slice(-1)[0];
      pagePath = currentPage?.route || '';
    } catch (error) {
      console.error('获取当前页面信息失败:', error);
      pagePath = '';
    }
    
    // 检查是否是首页（首页不显示返回按钮）
    this._showBackButton = !pagePath.includes('home');
    
    // 设置页面标题
    const pathSegment = pagePath.split('/').pop() || '';
    const currentRoute = routerConfig.find(route => pathSegment.includes(route.path));
    
    if (currentRoute?.title) {
      this._pageTitle = typeof currentRoute.title === 'string' 
        ? currentRoute.title 
        : currentRoute.title();
    }
    
    // 也可以设置微信小程序的页面标题
    try {
      if (typeof wx !== 'undefined' && wx.setNavigationBarTitle) {
        wx.setNavigationBarTitle({ title: this._pageTitle });
      }
    } catch (error) {
      console.error('设置导航栏标题失败:', error);
    }
  }
  
  // 使用getter替代signal()调用
  get showBackButton(): boolean {
    return this._showBackButton;
  }
  
  get pageTitle(): string {
    return this._pageTitle;
  }

  // 设置返回按钮状态
  setShowBackButton(show: boolean) {
    this._showBackButton = show;
  }
  
  // 设置页面标题
  setPageTitle(title: string) {
    this._pageTitle = title;
    // 同步设置微信小程序的页面标题
    try {
      if (typeof wx !== 'undefined' && wx.setNavigationBarTitle) {
        wx.setNavigationBarTitle({ title });
      }
    } catch (error) {
      console.error('设置导航栏标题失败:', error);
    }
  }

  // 微信小程序返回方法
  goBack(): void {
    try {
      if (typeof wx !== 'undefined' && wx.navigateBack) {
        wx.navigateBack();
      } else if (typeof window !== 'undefined' && window.history && window.history.back) {
        window.history.back();
      }
    } catch (error) {
      console.error('返回上一页失败:', error);
    }
  }
}
