"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
var CursorState;
(function (CursorState) {
    CursorState[CursorState["Blink"] = 0] = "Blink";
    CursorState[CursorState["AlwaysOn"] = 1] = "AlwaysOn";
    CursorState[CursorState["AlwaysOff"] = 2] = "AlwaysOff";
})(CursorState = exports.CursorState || (exports.CursorState = {}));
class CursorView extends util_1.DomWrapper.AppendableDomWrapper {
    constructor(isMajor, ticktock) {
        super("div", "mde-cursor");
        this._state = CursorState.Blink;
        this._isMajor = isMajor;
        this._ticktock = ticktock;
        this._dom.style.position = "absolute";
        this._dom.style.height = "22px";
        this._dom.style.width = "2px";
        if (this._isMajor)
            this._dom.classList.add("major");
        this.initializeBlinking();
    }
    initializeBlinking() {
        this._ticktock_pair = {
            tick: () => {
                if (this._state !== CursorState.AlwaysOff)
                    this._dom.style.opacity = "1";
            },
            tock: () => {
                if (this._state !== CursorState.AlwaysOn)
                    this._dom.style.opacity = "0";
            },
        };
        this._ticktock.register(this._ticktock_pair);
    }
    clearInterval() {
        this._ticktock.unregister(this._ticktock_pair);
    }
    get state() {
        return this._state;
    }
    set state(s) {
        this._state = s;
    }
    hide() {
        this._dom.style.display = "none";
    }
    show() {
        this._dom.style.display = "block";
    }
    isMajor() {
        return this._isMajor;
    }
    isHidden() {
        return this._dom.style.display == "none";
    }
    excite() {
        this.clearInterval();
        this._dom.style.opacity = "1";
        this.initializeBlinking();
    }
    setOff() {
        this.clearInterval();
        this._dom.style.opacity = "0";
    }
    setAbsoluteCoordinate(coordinate) {
        this._dom.style.left = coordinate.x + "px";
        this._dom.style.top = coordinate.y + "px";
    }
    dispose() {
        this.clearInterval();
    }
}
exports.CursorView = CursorView;
//# sourceMappingURL=viewCursor.js.map