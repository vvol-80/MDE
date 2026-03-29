"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var ChangeOperation;
(function (ChangeOperation) {
    ChangeOperation[ChangeOperation["INSERT"] = 0] = "INSERT";
    ChangeOperation[ChangeOperation["REMOVE"] = 1] = "REMOVE";
})(ChangeOperation = exports.ChangeOperation || (exports.ChangeOperation = {}));
class Change {
    constructor(_operation, _selection, _text) {
        this._opreation = _operation;
        this._selection = _selection;
        this._text = _text;
        this._next = null;
        this._prev = null;
    }
    get operation() {
        return this._opreation;
    }
    get selection() {
        return this._selection;
    }
    get text() {
        return this._text;
    }
    get next() {
        return this._next;
    }
    set next(_next) {
        this._next = _next;
    }
    get prev() {
        return this._prev;
    }
    set prev(_prev) {
        this._prev = _prev;
    }
}
exports.Change = Change;
//# sourceMappingURL=change.js.map