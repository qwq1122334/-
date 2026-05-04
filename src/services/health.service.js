var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
import { StorageService } from './storage.service';
// 服务类
var HealthService = /** @class */ (function () {
    function HealthService() {
        this.healthRecordsKey = 'health_records';
        this.storageService = new StorageService();
        this._records = this.storageService.getItem(this.healthRecordsKey, []);
    }
    Object.defineProperty(HealthService.prototype, "records", {
        // 获取所有记录
        get: function () {
            return this._records;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(HealthService.prototype, "last7Records", {
        // 获取最近7条记录
        get: function () {
            return this._records.slice(-7);
        },
        enumerable: false,
        configurable: true
    });
    HealthService.prototype.addRecord = function (recordData) {
        var newRecord = __assign(__assign({}, recordData), { id: Date.now(), timestamp: Date.now() });
        this._records = __spreadArray(__spreadArray([], this._records, true), [newRecord], false);
        this.storageService.setItem(this.healthRecordsKey, this._records);
    };
    HealthService.prototype.deleteRecord = function (id) {
        this._records = this._records.filter(function (r) { return r.id !== id; });
        this.storageService.setItem(this.healthRecordsKey, this._records);
    };
    HealthService.prototype.getLastRecordTimestamp = function () {
        if (this._records.length === 0) {
            return null;
        }
        return this._records[this._records.length - 1].timestamp;
    };
    HealthService.prototype.importData = function (dataString) {
        try {
            // 在微信小程序中使用Base64编码/解码需要特殊处理
            // 使用更通用的方式处理Base64解码
            var decodedString = void 0;
            if (typeof wx !== 'undefined' && wx.base64Decode) {
                decodedString = wx.base64Decode(dataString);
            }
            else {
                // 降级处理，使用通用的Base64解码方式
                try {
                    // 浏览器环境的Base64解码方式
                    if (typeof atob !== 'undefined') {
                        decodedString = decodeURIComponent(atob(dataString).split('').map(function (c) {
                            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                        }).join(''));
                    }
                    else {
                        // 不支持Base64解码的环境
                        throw new Error('不支持Base64解码');
                    }
                }
                catch (error) {
                    console.error('Base64解码失败:', error);
                    return { success: false, message: '数据解码失败' };
                }
            }
            var parsedData = JSON.parse(decodedString);
            if (Array.isArray(parsedData) && parsedData.every(function (item) { return 'id' in item && 'type' in item && 'timestamp' in item; })) {
                this._records = parsedData;
                this.storageService.setItem(this.healthRecordsKey, parsedData);
                return { success: true, message: '数据导入成功！' };
            }
            else {
                return { success: false, message: '无效的数据格式。' };
            }
        }
        catch (e) {
            console.error("Import failed", e);
            return { success: false, message: '数据导入失败，代码可能不正确。' };
        }
    };
    HealthService.prototype.exportData = function () {
        var dataString = JSON.stringify(this._records);
        // 在微信小程序中使用Base64编码/解码需要特殊处理
        if (typeof wx !== 'undefined' && wx.base64Encode) {
            return wx.base64Encode(dataString);
        }
        else {
            // 降级处理，使用通用的Base64编码方式
            try {
                // 浏览器环境的Base64编码方式
                if (typeof btoa !== 'undefined') {
                    return btoa(encodeURIComponent(dataString).replace(/%([0-9A-F]{2})/g, function (match, p1) {
                        return String.fromCharCode(parseInt(p1, 16));
                    }));
                }
                else {
                    // 不支持Base64编码的环境，返回原始数据
                    console.warn('不支持Base64编码，返回原始数据');
                    return dataString;
                }
            }
            catch (error) {
                console.error('Base64编码失败:', error);
                return dataString;
            }
        }
    };
    return HealthService;
}());
export { HealthService };
