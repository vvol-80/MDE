"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const viewButton_1 = require("./viewButton");
const typescript_domhelper_1 = require("typescript-domhelper");
class ToolbarView extends util_1.DomWrapper.FixedElement {
    constructor(options, rightOptions) {
        super("div", "mde-toolbar");
        this.height = ToolbarView.DefaultHeight;
        this._dom.style.overflowX = "scroll";
        this._dom.style.overflowY = "hidden";
        this._dom.style.whiteSpace = "nowrap";
        this.buttonContainer = typescript_domhelper_1.Dom.Div("toolbar-button-container");
        this._dom.appendChild(this.buttonContainer);
        this.buttonViews = [];
        this.buttonNamesMap = new Map();
        options.forEach((value, index) => {
            let bv = new viewButton_1.ButtonView(ToolbarView.DefaultHeight, ToolbarView.DefaultHeight);
            bv.setContentFromOption(value);
            this.buttonViews.push(bv);
            this.buttonNamesMap.set(value.name, index);
            bv.element().style.position = "relative";
            bv.appendTo(this.buttonContainer);
            if (value.onClick) {
                bv.on("click", (e) => {
                    value.onClick(e);
                });
            }
        });
        if (rightOptions) {
            rightOptions.forEach((value, index) => {
                let bv = new viewButton_1.ButtonView(ToolbarView.DefaultHeight, ToolbarView.DefaultHeight);
                bv.setContentFromOption(value);
                this.buttonViews.push(bv);
                this.buttonNamesMap.set(value.name, index);
                bv.element().style.position = "relative";
                bv.element().style.cssFloat = "right";
                bv.appendTo(this.buttonContainer);
                if (value.onClick) {
                    bv.on("click", (e) => {
                        value.onClick(e);
                    });
                }
            });
        }
    }
    getButtonViewByIndex(index) {
        if (index < 0 || index >= this.buttonViews.length)
            throw new Error("Index out of range, can not find the button view. #Index:" + index);
        return this.buttonViews[index];
    }
    getButtonViewByName(name) {
        let index = this.buttonNamesMap.get(name);
        if (index !== undefined)
            return this.buttonViews[index];
        else
            throw new Error("Button doesn't exisit. #Name:" + name);
    }
    removeButtonByName(name) {
        let button = this.getButtonViewByName(name);
        button.dispose();
    }
    removeButtonByIndex(index) {
        let button = this.getButtonViewByIndex(index);
        button.dispose();
    }
    dispose() {
    }
}
ToolbarView.DefaultHeight = 36;
exports.ToolbarView = ToolbarView;
//# sourceMappingURL=viewToolbar.js.map