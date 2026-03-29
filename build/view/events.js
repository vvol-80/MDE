"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class ScrollHeightChangedEvent extends Event {
    constructor(newHeight, oldHeight) {
        super("scrollHeightChanged");
        this._scroll_height = newHeight;
        this._old_height = oldHeight;
    }
    get newHeight() {
        return this._scroll_height;
    }
    get oldHeight() {
        return this._old_height;
    }
}
exports.ScrollHeightChangedEvent = ScrollHeightChangedEvent;
class CursorMoveEvent extends Event {
    constructor(pos, abs_co) {
        super("cursorMove");
        this._pos = pos;
        this._co = abs_co;
    }
    get position() {
        return this._pos;
    }
    get absoluteCoordinate() {
        return this._co;
    }
}
exports.CursorMoveEvent = CursorMoveEvent;
//# sourceMappingURL=events.js.map