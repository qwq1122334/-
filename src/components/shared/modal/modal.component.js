// 微信小程序模态框组件
var ModalComponent = /** @class */ (function () {
    function ModalComponent() {
        // 使用普通变量存储显示状态
        this._visible = false;
        // 回调函数替代Angular的output
        this._onCloseCallback = null;
    }
    // 微信小程序组件初始化方法
    ModalComponent.prototype.attached = function () {
        // 组件初始化时的逻辑
    };
    // 设置关闭回调
    ModalComponent.prototype.setOnClose = function (callback) {
        this._onCloseCallback = callback;
    };
    // 设置模态框可见性
    ModalComponent.prototype.setVisible = function (visible) {
        this._visible = visible;
    };
    Object.defineProperty(ModalComponent.prototype, "visible", {
        // 获取模态框可见性
        get: function () {
            return this._visible;
        },
        enumerable: false,
        configurable: true
    });
    // 关闭模态框
    ModalComponent.prototype.onClose = function () {
        this._visible = false;
        // 调用回调函数
        if (this._onCloseCallback) {
            this._onCloseCallback();
        }
    };
    // 显示模态框
    ModalComponent.prototype.show = function () {
        this._visible = true;
    };
    // 隐藏模态框
    ModalComponent.prototype.hide = function () {
        this._visible = false;
        // 调用回调函数
        if (this._onCloseCallback) {
            this._onCloseCallback();
        }
    };
    return ModalComponent;
}());
export { ModalComponent };
