"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class StringBuffer {
    get buffer() {
        return this._buf;
    }
    constructor() {
        this._buf = new Array();
    }
    push(s) {
        this._buf.push(s);
    }
    getStr() {
        return this._buf.join("");
    }
    get length() {
        return this._buf.length;
    }
}
exports.StringBuffer = StringBuffer;
//# sourceMappingURL=stringBuffer.js.map