// 微信小程序设置组件
import { SettingsService } from '../../services/settings.service';
var SettingsComponent = /** @class */ (function () {
    function SettingsComponent() {
        // 直接实例化服务
        this.settingsService = new SettingsService();
    }
    // 微信小程序页面初始化方法
    SettingsComponent.prototype.onLoad = function () {
        // 页面加载时的逻辑
    };
    Object.defineProperty(SettingsComponent.prototype, "darkMode", {
        get: function () {
            return this.settingsService.darkMode;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SettingsComponent.prototype, "fontSize", {
        get: function () {
            return this.settingsService.fontSize;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SettingsComponent.prototype, "textToSpeech", {
        get: function () {
            return this.settingsService.textToSpeech;
        },
        enumerable: false,
        configurable: true
    });
    SettingsComponent.prototype.toggleDarkMode = function () {
        this.settingsService.toggleDarkMode();
    };
    SettingsComponent.prototype.setFontSize = function (size) {
        this.settingsService.setFontSize(size);
    };
    SettingsComponent.prototype.toggleTextToSpeech = function () {
        this.settingsService.toggleTextToSpeech();
    };
    return SettingsComponent;
}());
export { SettingsComponent };
