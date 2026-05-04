import { SettingsService } from './services/settings.service';
import { HealthService } from './services/health.service';
// 移除Angular依赖，转换为微信小程序兼容格式
var AppComponent = /** @class */ (function () {
    function AppComponent() {
        this.showHealthReminder = false;
        this.settingsService = new SettingsService();
        this.healthService = new HealthService();
        // 初始化设置
        this.initSettings();
    }
    // 初始化设置
    AppComponent.prototype.initSettings = function () {
        var darkMode = this.settingsService.darkMode;
        var fontSize = this.settingsService.fontSize;
        // 微信小程序中使用wx.setNavigationBarColor等方法设置主题
        if (darkMode) {
            wx.setNavigationBarColor({
                frontColor: '#ffffff',
                backgroundColor: '#1a1a1a'
            });
        }
        // 字体大小在页面样式中处理
    };
    // 生命周期方法，对应微信小程序的onLoad
    AppComponent.prototype.onLoad = function () {
        this.checkHealthRecordTime();
    };
    AppComponent.prototype.checkHealthRecordTime = function () {
        var lastRecordTime = this.healthService.getLastRecordTimestamp();
        if (lastRecordTime) {
            var oneDay = 24 * 60 * 60 * 1000;
            var now = Date.now();
            if (now - lastRecordTime > oneDay) {
                this.showHealthReminder = true;
                this.showReminderModal();
            }
        }
        else {
            // 如果没有记录，显示提醒
            this.showHealthReminder = true;
            this.showReminderModal();
        }
    };
    // 显示提醒模态框
    AppComponent.prototype.showReminderModal = function () {
        wx.showModal({
            title: '健康记录提醒',
            content: '您已经超过一天没有记录健康数据了，建议及时记录。',
            success: function (res) {
                if (res.confirm) {
                    // 跳转到健康页面
                    wx.navigateTo({
                        url: '/pages/health/health'
                    });
                }
            }
        });
    };
    AppComponent.prototype.closeModal = function () {
        this.showHealthReminder = false;
    };
    return AppComponent;
}());
export { AppComponent };
