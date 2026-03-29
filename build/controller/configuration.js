"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const configuration_1 = require("../model/configuration");
function configurationThunk(mde) {
    return {
        "general": {
            labelThunk: () => util_1.i18n.getString("config.general"),
            items: {
                "language": {
                    labelThunk: () => util_1.i18n.getString("config.general.language"),
                    type: configuration_1.ConfigItemType.Options,
                    options: [{
                            name: "chs",
                            labelThunk: () => util_1.i18n.getString("config.general.language.chs"),
                        }, {
                            name: "esn",
                            labelThunk: () => util_1.i18n.getString("config.general.language.esn"),
                        }],
                    value: util_1.i18n.getDefaultLanguage(),
                },
                "showLineNumber": {
                    labelThunk: () => util_1.i18n.getString("config.general.showLineNumber"),
                    type: configuration_1.ConfigItemType.Checkbox,
                    onChanged: (value) => {
                        if (typeof value !== "boolean")
                            throw new TypeError("value must be boolean");
                        if (value !== mde.editorView.showLineNumber) {
                            mde.editorView.toggleLineNumber();
                        }
                    },
                    triggerOnStart: true,
                    value: true,
                }
            }
        },
        "style": {
            labelThunk: () => util_1.i18n.getString("config.style"),
            items: {
                "fontSize": {
                    labelThunk: () => util_1.i18n.getString("config.style.fontSize"),
                    type: configuration_1.ConfigItemType.Radio,
                    options: [{
                            name: "big",
                            labelThunk: () => util_1.i18n.getString("config.style.fontSize.big"),
                        }, {
                            name: "normal",
                            labelThunk: () => util_1.i18n.getString("config.style.fontSize.normal"),
                        }, {
                            name: "small",
                            labelThunk: () => util_1.i18n.getString("config.style.fontSize.small"),
                        }],
                    value: "normal",
                    onChanged: (value) => {
                        let docElem = document.querySelector(".mde-document");
                        let previewElem = document.querySelector(".mde-preview-document");
                        function addClass(elems, className) {
                            elems.forEach((elem) => elem.classList.add(className));
                        }
                        function clearClass(elems) {
                            elems.forEach((elem) => {
                                elem.classList.remove("big-font");
                                elem.classList.remove("normal-font");
                                elem.classList.remove("small-font");
                            });
                        }
                        let elems = [docElem, previewElem];
                        clearClass(elems);
                        switch (value) {
                            case "big":
                                addClass(elems, "big-font");
                                break;
                            case "normal":
                                addClass(elems, "normal-font");
                                break;
                            case "small":
                                addClass(elems, "small-font");
                                break;
                        }
                    }
                },
                "lineHeight": {
                    labelThunk: () => util_1.i18n.getString("config.style.lineHeight"),
                    type: configuration_1.ConfigItemType.Text,
                    value: "18",
                    validators: [configuration_1.ValidatorGenerator.NumberInRange(14, 25)]
                }
            }
        }
    };
}
exports.configurationThunk = configurationThunk;
//# sourceMappingURL=configuration.js.map