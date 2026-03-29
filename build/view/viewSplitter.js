"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
class SplitterView extends util_1.DomWrapper.FixedElement {
    constructor(width = -1) {
        super("div", "mde-splitter");
        width = width >= 0 ? width : SplitterView.DefaultWidth;
        this.width = width;
        this.isDisplay = true;
    }
    get isDisplay() {
        return this._isDisplay;
    }
    set isDisplay(v) {
        if (this._isDisplay !== v) {
            this._isDisplay = v;
            if (v) {
                this._dom.style.display = "block";
            }
            else {
                this._dom.style.display = "none";
            }
        }
    }
    dispose() {
    }
}
SplitterView.DefaultWidth = 4;
exports.SplitterView = SplitterView;
//# sourceMappingURL=viewSplitter.js.map