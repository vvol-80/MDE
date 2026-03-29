"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../../util");
var SettingOptionType;
(function (SettingOptionType) {
    SettingOptionType[SettingOptionType["Header"] = 0] = "Header";
    SettingOptionType[SettingOptionType["Toggle"] = 1] = "Toggle";
    SettingOptionType[SettingOptionType["TextInput"] = 2] = "TextInput";
    SettingOptionType[SettingOptionType["TextArea"] = 3] = "TextArea";
})(SettingOptionType = exports.SettingOptionType || (exports.SettingOptionType = {}));
function isSettingItemOption(obj) {
    return (obj.name && obj.type) && (typeof obj.name === "string" && typeof obj.type === "object");
}
exports.isSettingItemOption = isSettingItemOption;
class SettingItemView extends util_1.DomWrapper.AbsoluteElement {
    constructor() {
        super("div", "mde-setting-item");
    }
    dispose() {
        if (this._dom) {
            this._dom.remove();
            this._dom = null;
        }
    }
}
class ToggleSettingItemView extends SettingItemView {
    constructor() {
        super();
    }
}
class InputSettingItemView extends SettingItemView {
    constructor() {
        super();
    }
}
class SettingView extends util_1.DomWrapper.AbsoluteElement {
    constructor(options) {
        super("div", "mde-setting");
        options.forEach((option) => {
            if (option === "splitter") {
            }
            else {
                let op = option;
            }
        });
    }
    dispose() {
        if (this._dom !== null) {
            this._dom.remove();
            this._dom = null;
        }
    }
}
exports.SettingView = SettingView;
//# sourceMappingURL=viewSetting.js.map