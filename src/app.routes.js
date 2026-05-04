export var APP_ROUTES = [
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
export function navigateTo(path) {
    var route = APP_ROUTES.find(function (r) { return r.path === path; });
    if (route) {
        wx.navigateTo({
            url: route.pagePath
        });
    }
    else {
        console.error("Route not found: ".concat(path));
    }
}
