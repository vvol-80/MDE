"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const queue_1 = require("./queue");
class FixSizeStack {
    constructor(_fix_size) {
        this._fix_size = _fix_size;
        this._deque = new queue_1.Deque();
    }
    push(obj) {
        this._deque.push_back(obj);
        while (this._deque.size() > this._fix_size) {
            this._deque.pop_front();
        }
    }
    pop() {
        return this._deque.pop_back();
    }
    size() {
        return this._deque.size();
    }
    empty() {
        return this._deque.size() == 0;
    }
}
exports.FixSizeStack = FixSizeStack;
//# sourceMappingURL=stack.js.map