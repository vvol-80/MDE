"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
class InputerView extends util_1.DomWrapper.AbsoluteElement {
    constructor() {
        super("textarea", "mde-inputer");
        this._focused = false;
        this._isCompositing = false;
        this._isComposintThunkTimers = [];
        this._dom.addEventListener("focus", (evt) => {
            this._focused = true;
        });
        this._dom.addEventListener("blur", (evt) => {
            this._focused = false;
        });
        this._dom.addEventListener("compositionstart", (evt) => {
            this._isCompositing = true;
        });
        this._dom.addEventListener("compositionend", (evt) => {
            this._isComposintThunkTimers.push(setTimeout(() => {
                this._isCompositing = false;
            }, 5));
        });
    }
    clearContent() {
        this.dom.value = "";
    }
    setAbsoluteCoordinate(coordinate) {
        this.left = coordinate.x;
        this.top = coordinate.y;
    }
    isFosused() {
        return this._focused;
    }
    isCompositioning() {
        return this._isCompositing;
    }
    dispose() {
        this._isComposintThunkTimers.forEach((t) => {
            clearTimeout(t);
        });
    }
    hide() {
        this.dom.style.display = "none";
    }
    show() {
        this.dom.style.display = "block";
    }
    isHidden() {
        return this.dom.style.display == "none";
    }
    get dom() {
        return this._dom;
    }
    get value() {
        return this.dom.value;
    }
    set value(content) {
        this.dom.value = content;
    }
}
exports.InputerView = InputerView;
//# sourceMappingURL=viewInputer.js.map