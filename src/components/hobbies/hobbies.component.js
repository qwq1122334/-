// 微信小程序爱好组件
var HobbiesComponent = /** @class */ (function () {
    function HobbiesComponent() {
        // 使用普通数组替代Angular的signal
        this._hobbies = [
            { name: '舞蹈', description: '参加我们每周的舞蹈课。欢迎所有风格！', icon: '💃', contactInfo: '请联系社区中心前台加入小组。' },
            { name: '象棋社', description: '挑战您的大脑，结交新朋友。', icon: '♟️', contactInfo: '象棋社每周三下午2点活动，直接前来即可！' },
            { name: '钓鱼', description: '和我们的钓鱼小组一起在湖边放松。', icon: '🎣', contactInfo: '需要钓鱼证。请联系张先生了解小组详情。' },
            { name: '广场舞', description: '一种锻炼和社交的有趣方式。', icon: '🕺', contactInfo: '每周五晚上活动，欢迎初学者。' },
        ];
        this._selectedHobby = null;
    }
    // 微信小程序页面初始化方法
    HobbiesComponent.prototype.onLoad = function () {
        // 页面加载时的逻辑
    };
    Object.defineProperty(HobbiesComponent.prototype, "hobbies", {
        // 使用getter替代signal()调用
        get: function () {
            return this._hobbies;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(HobbiesComponent.prototype, "selectedHobby", {
        get: function () {
            return this._selectedHobby;
        },
        enumerable: false,
        configurable: true
    });
    HobbiesComponent.prototype.selectHobby = function (hobby) {
        var _a;
        this._selectedHobby = ((_a = this._selectedHobby) === null || _a === void 0 ? void 0 : _a.name) === hobby.name ? null : hobby;
    };
    return HobbiesComponent;
}());
export { HobbiesComponent };
