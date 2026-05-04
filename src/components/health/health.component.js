var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
// 微信小程序健康组件
import { HealthService } from '../../services/health.service';
// 简化的表单验证函数 - 确保使用小写validators
var validators = {
    required: function (value) { return !!value || '此字段为必填项'; },
    min: function (min) { return function (value) { return Number(value) >= min || "\u503C\u5FC5\u987B\u5927\u4E8E\u7B49\u4E8E ".concat(min); }; },
    max: function (max) { return function (value) { return Number(value) <= max || "\u503C\u5FC5\u987B\u5C0F\u4E8E\u7B49\u4E8E ".concat(max); }; }
};
// 简化的表单构建器
var SimpleFormBuilder = /** @class */ (function () {
    function SimpleFormBuilder() {
    }
    SimpleFormBuilder.prototype.group = function (controlsConfig) {
        return {
            value: Object.keys(controlsConfig).reduce(function (acc, key) {
                acc[key] = controlsConfig[key][0];
                return acc;
            }, {}),
            validators: Object.keys(controlsConfig).reduce(function (acc, key) {
                acc[key] = controlsConfig[key][1];
                return acc;
            }, {}),
            valid: true,
            reset: function (newValues) {
                Object.assign(this.value, newValues || {});
            },
            validate: function () {
                var isValid = true;
                for (var key in this.validators) {
                    var valResults = this.validators[key];
                    var value = this.value[key];
                    if (Array.isArray(valResults)) {
                        for (var _i = 0, valResults_1 = valResults; _i < valResults_1.length; _i++) {
                            var validator = valResults_1[_i];
                            var result = validator(value);
                            if (result !== true) {
                                isValid = false;
                                break;
                            }
                        }
                    }
                    else if (valResults) {
                        var result = valResults(value);
                        if (result !== true) {
                            isValid = false;
                        }
                    }
                }
                this.valid = isValid;
                return isValid;
            }
        };
    };
    return SimpleFormBuilder;
}());
// 微信小程序健康组件类
var HealthComponent = /** @class */ (function () {
    // 使用构造函数确保正确的初始化顺序
    function HealthComponent() {
        // 先声明并初始化SimpleFormBuilder实例
        this.fb = new SimpleFormBuilder();
        // 再声明HealthService
        this.healthService = new HealthService();
        // 使用简单变量替代Angular信号
        this.formType = null;
        this.dataTransferMode = 'idle';
        this.importStatus = null;
        this.exportedData = '';
        this.bpForm = this.fb.group({
            systolic: ['', [validators.required, validators.min(50), validators.max(300)]],
            diastolic: ['', [validators.required, validators.min(30), validators.max(200)]]
        });
        this.bsForm = this.fb.group({
            sugarLevel: ['', [validators.required, validators.min(1), validators.max(500)]],
            sugarType: ['fasting', validators.required]
        });
        this.importForm = this.fb.group({
            importData: ['', validators.required]
        });
    }
    Object.defineProperty(HealthComponent.prototype, "records", {
        get: function () {
            return this.healthService.records;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(HealthComponent.prototype, "last7Records", {
        get: function () {
            return this.healthService.last7Records;
        },
        enumerable: false,
        configurable: true
    });
    Object.defineProperty(HealthComponent.prototype, "maxChartValue", {
        // 计算属性替代computed
        get: function () {
            var values = this.last7Records.flatMap(function (r) { var _a, _b, _c; return [(_a = r.systolic) !== null && _a !== void 0 ? _a : 0, (_b = r.diastolic) !== null && _b !== void 0 ? _b : 0, (_c = r.sugarLevel) !== null && _c !== void 0 ? _c : 0]; });
            return Math.max.apply(Math, __spreadArray(__spreadArray([], values, false), [100], false)); // 确保图表有最小高度
        },
        enumerable: false,
        configurable: true
    });
    HealthComponent.prototype.setFormType = function (type) {
        this.formType = type;
    };
    HealthComponent.prototype.saveBloodPressure = function () {
        if (this.bpForm.validate()) {
            var _a = this.bpForm.value, systolic = _a.systolic, diastolic = _a.diastolic;
            this.healthService.addRecord({
                type: 'blood_pressure',
                systolic: Number(systolic),
                diastolic: Number(diastolic)
            });
            this.bpForm.reset();
            this.formType = null;
        }
    };
    HealthComponent.prototype.saveBloodSugar = function () {
        if (this.bsForm.validate()) {
            var _a = this.bsForm.value, sugarLevel = _a.sugarLevel, sugarType = _a.sugarType;
            this.healthService.addRecord({
                type: 'blood_sugar',
                sugarLevel: Number(sugarLevel),
                sugarType: sugarType
            });
            this.bsForm.reset({ sugarType: 'fasting' });
            this.formType = null;
        }
    };
    HealthComponent.prototype.deleteRecord = function (id) {
        var _this = this;
        // 微信小程序使用wx.showModal替代confirm
        wx.showModal({
            title: '确认删除',
            content: '您确定要删除此记录吗？',
            success: function (res) {
                if (res.confirm) {
                    _this.healthService.deleteRecord(id);
                }
            }
        });
    };
    HealthComponent.prototype.getBarHeight = function (value) {
        if (value === undefined)
            return '0%';
        var percentage = (value / this.maxChartValue) * 100;
        return "".concat(Math.max(percentage, 1), "%"); // min height of 1%
    };
    HealthComponent.prototype.setExportMode = function () {
        this.dataTransferMode = 'export';
        this.exportedData = this.healthService.exportData();
    };
    HealthComponent.prototype.importData = function () {
        var data = this.importForm.value.importData;
        if (data) {
            var result = this.healthService.importData(data);
            this.importStatus = result;
            if (result.success) {
                // 直接重置状态，避免使用setTimeout可能导致的类型问题
                this.dataTransferMode = 'idle';
                this.importStatus = null;
                this.importForm.reset();
            }
        }
    };
    return HealthComponent;
}());
export { HealthComponent };
