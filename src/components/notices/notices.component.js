// 微信小程序公告组件
import { SettingsService } from '../../services/settings.service';
var NoticesComponent = /** @class */ (function () {
    function NoticesComponent() {
        // 使用普通变量替代Angular的signal
        this._notices = [
            { id: 1, title: '社区花园春季种植日', summary: '本周六和我们一起种植新的花卉和蔬菜。', content: '关于种植日的全部详情...', date: '2024年5月15日' },
            { id: 2, title: '每周象棋俱乐部会议', summary: '象棋俱乐部将于周三在社区中心举行会议。', content: '欢迎所有水平的爱好者参加...', date: '2024年5月12日' },
            { id: 3, title: '关于垃圾收集的重要更新', summary: '下个月开始将实行新的垃圾和回收物收集时间表。', content: '请注意新的收集日期...', date: '2024年5月10日' }
        ];
        this._selectedNotice = null;
        this._isSpeaking = false;
        // 直接实例化服务
        this.settingsService = new SettingsService();
    }
    // 微信小程序页面初始化方法
    NoticesComponent.prototype.onLoad = function () {
        // 页面加载时的逻辑
    };
    Object.defineProperty(NoticesComponent.prototype, "notices", {
        // 使用getter替代signal()调用
        get: function () {
            return this._notices;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(NoticesComponent.prototype, "selectedNotice", {
        get: function () {
            return this._selectedNotice;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(NoticesComponent.prototype, "isSpeaking", {
        get: function () {
            return this._isSpeaking;
        },
        enumerable: false,
        configurable: true
    });
    NoticesComponent.prototype.selectNotice = function (notice) {
        var _a;
        this._selectedNotice = ((_a = this._selectedNotice) === null || _a === void 0 ? void 0 : _a.id) === notice.id ? null : notice;
    };
    NoticesComponent.prototype.speak = function (text) {
        var _this = this;
        // 检查是否开启了文字转语音
        if (!this.settingsService.textToSpeech)
            return;
        if (this._isSpeaking) {
            if (typeof window !== 'undefined' && window.speechSynthesis) {
                window.speechSynthesis.cancel();
            }
            this._isSpeaking = false;
            return;
        }
        // 检查是否支持Web Speech API
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
            try {
                var utterance = new SpeechSynthesisUtterance(text);
                utterance.onstart = function () { return _this._isSpeaking = true; };
                utterance.onend = function () { return _this._isSpeaking = false; };
                utterance.onerror = function () { return _this._isSpeaking = false; };
                window.speechSynthesis.speak(utterance);
            }
            catch (error) {
                console.error('语音合成失败:', error);
                this._isSpeaking = false;
            }
        }
    };
    return NoticesComponent;
}());
export { NoticesComponent };
