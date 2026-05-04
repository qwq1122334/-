import { StorageService } from './storage.service';
var SettingsService = /** @class */ (function () {
    function SettingsService() {
        this.storageService = new StorageService();
        // 从存储中加载设置
        this._darkMode = this.storageService.getItem('settings-darkMode', false);
        this._fontSize = this.storageService.getItem('settings-fontSize', 'default');
        this._textToSpeech = this.storageService.getItem('settings-tts', true);
    }
    Object.defineProperty(SettingsService.prototype, "darkMode", {
        // 使用getter替代signal()调用
        get: function () {
            return this._darkMode;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SettingsService.prototype, "fontSize", {
        get: function () {
            return this._fontSize;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(SettingsService.prototype, "textToSpeech", {
        get: function () {
            return this._textToSpeech;
        },
        enumerable: false,
        configurable: true
    });
    SettingsService.prototype.toggleDarkMode = function () {
        this._darkMode = !this._darkMode;
        this.storageService.setItem('settings-darkMode', this._darkMode);
    };
    SettingsService.prototype.setFontSize = function (size) {
        this._fontSize = size;
        this.storageService.setItem('settings-fontSize', this._fontSize);
    };
    SettingsService.prototype.toggleTextToSpeech = function () {
        this._textToSpeech = !this._textToSpeech;
        this.storageService.setItem('settings-tts', this._textToSpeech);
    };
    return SettingsService;
}());
export { SettingsService };
