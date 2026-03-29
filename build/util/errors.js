"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class NotInRangeError extends Error {
    constructor(data, max, min) {
        super("Not in range.");
        this._data = data;
        this._max = max;
        this._min = min;
        this.message = "<NotInRange " +
            "max=" + this._max +
            " min=" + this._min +
            " data=" + this._data +
            ">";
    }
    get maxBound() {
        return this._max;
    }
    get minBound() {
        return this._min;
    }
    get data() {
        return this._data;
    }
}
exports.NotInRangeError = NotInRangeError;
//# sourceMappingURL=errors.js.map