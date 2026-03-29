"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class TickTockUtil {
    constructor(ms) {
        this._pairs = [];
        let tick = false;
        this._timer = setInterval(() => {
            if (tick) {
                this._pairs.forEach((pair) => {
                    pair.tick();
                });
            }
            else {
                this._pairs.forEach((pair) => {
                    pair.tock();
                });
            }
            tick = !tick;
        }, ms);
    }
    register(pair) {
        this._pairs.push(pair);
    }
    unregister(pair) {
        let pairIndex;
        for (pairIndex = 0; pairIndex < this._pairs.length; pairIndex++) {
            if (this._pairs[pairIndex] === pair)
                break;
        }
        if (pairIndex < this._pairs.length) {
            if (this._pairs.length === 1) {
                this._pairs = [];
            }
            else {
                for (let i = pairIndex; i < this._pairs.length - 1; i++) {
                    this._pairs[i] = this._pairs[i + 1];
                }
                this._pairs.length--;
            }
            return true;
        }
        return false;
    }
    dispose() {
        clearInterval(this._timer);
    }
}
exports.TickTockUtil = TickTockUtil;
//# sourceMappingURL=ticktock.js.map