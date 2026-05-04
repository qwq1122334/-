// 微信小程序头部组件
// 模拟路由配置
var routerConfig = [
    { path: 'home', title: '首页' },
    { path: 'hobbies', title: '兴趣爱好' },
    { path: 'notices', title: '社区公告' },
    { path: 'settings', title: '设置' },
    { path: 'health', title: '健康管理' }
];
var HeaderComponent = /** @class */ (function () {
    function HeaderComponent() {
        // 使用普通变量替代Angular的signal
        this._showBackButton = false;
        this._pageTitle = '社区智慧养老';
    }
    // 微信小程序页面初始化方法
    HeaderComponent.prototype.onLoad = function (options) {
        // 初始化时检查是否是首页
        var currentPage;
        var pagePath = '';
        try {
            var pages = typeof getCurrentPages === 'function' ? getCurrentPages() : [];
            currentPage = pages.slice(-1)[0];
            pagePath = (currentPage === null || currentPage === void 0 ? void 0 : currentPage.route) || '';
        }
        catch (error) {
            console.error('获取当前页面信息失败:', error);
            pagePath = '';
        }
        // 检查是否是首页（首页不显示返回按钮）
        this._showBackButton = !pagePath.includes('home');
        // 设置页面标题
        var pathSegment = pagePath.split('/').pop() || '';
        var currentRoute = routerConfig.find(function (route) { return pathSegment.includes(route.path); });
        if (currentRoute === null || currentRoute === void 0 ? void 0 : currentRoute.title) {
            this._pageTitle = typeof currentRoute.title === 'string'
                ? currentRoute.title
                : currentRoute.title();
        }
        // 也可以设置微信小程序的页面标题
        try {
            if (typeof wx !== 'undefined' && wx.setNavigationBarTitle) {
                wx.setNavigationBarTitle({ title: this._pageTitle });
            }
        }
        catch (error) {
            console.error('设置导航栏标题失败:', error);
        }
    };
    Object.defineProperty(HeaderComponent.prototype, "showBackButton", {
        // 使用getter替代signal()调用
        get: function () {
            return this._showBackButton;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(HeaderComponent.prototype, "pageTitle", {
        get: function () {
            return this._pageTitle;
        },
        enumerable: false,
        configurable: true
    });
    // 设置返回按钮状态
    HeaderComponent.prototype.setShowBackButton = function (show) {
        this._showBackButton = show;
    };
    // 设置页面标题
    HeaderComponent.prototype.setPageTitle = function (title) {
        this._pageTitle = title;
        // 同步设置微信小程序的页面标题
        try {
            if (typeof wx !== 'undefined' && wx.setNavigationBarTitle) {
                wx.setNavigationBarTitle({ title: title });
            }
        }
        catch (error) {
            console.error('设置导航栏标题失败:', error);
        }
    };
    // 微信小程序返回方法
    HeaderComponent.prototype.goBack = function () {
        try {
            if (typeof wx !== 'undefined' && wx.navigateBack) {
                wx.navigateBack();
            }
            else if (typeof window !== 'undefined' && window.history && window.history.back) {
                window.history.back();
            }
        }
        catch (error) {
            console.error('返回上一页失败:', error);
        }
    };
    return HeaderComponent;
}());
export { HeaderComponent };
