var StorageService = /** @class */ (function () {
    function StorageService() {
    }
    StorageService.prototype.setItem = function (key, value) {
        try {
            // 仅使用微信小程序的存储API
            wx.setStorageSync(key, value);
        }
        catch (e) {
            console.error('Error saving to storage', e);
        }
    };
    StorageService.prototype.getItem = function (key, defaultValue) {
        try {
            // 仅使用微信小程序的存储API
            var item = wx.getStorageSync(key);
            return item !== '' ? item : defaultValue;
        }
        catch (e) {
            console.error('Error reading from storage', e);
            return defaultValue;
        }
    };
    return StorageService;
}());
export { StorageService };
