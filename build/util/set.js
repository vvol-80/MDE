"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function mergeSet(a, b) {
    let result = new Set();
    function addToResult(e) {
        result.add(e);
    }
    a.forEach(addToResult);
    b.forEach(addToResult);
    return result;
}
exports.mergeSet = mergeSet;
//# sourceMappingURL=set.js.map