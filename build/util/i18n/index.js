"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require("fs");
const path = require("path");
const electron_1 = require("electron");
let localesMapper = {
    "zh": "chs",
    "zh-CN": "chs",
};
let items = null;
class i18n {
    static getCurrentLoacles() {
        return electron_1.remote.getGlobal("appLocales");
    }
    static getDefaultLanguage() {
        return localesMapper[i18n.getCurrentLoacles()];
    }
    static InitializeI18n(language) {
        if (language === undefined)
            language = "esn";
        let content = fs.readFileSync(path.join(__dirname, "../../../i18n/", language, "menu.i18n.json"), "utf8");
        items = JSON.parse(content);
        content =
            fs.readFileSync(path.join(__dirname, "../../../i18n/", language, "web.i18n.json"), "utf8");
        let web = JSON.parse(content);
        for (let name in web) {
            items[name] = web[name];
        }
    }
    static getString(tag) {
        if (!items)
            throw new I18nNotInitializeError();
        return items[tag];
    }
}
exports.i18n = i18n;
class I18nNotInitializeError extends Error {
    constructor() {
        super("i18n service is not initialized");
    }
}
exports.I18nNotInitializeError = I18nNotInitializeError;
//# sourceMappingURL=index.js.map