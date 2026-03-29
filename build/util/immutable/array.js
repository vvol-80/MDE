"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class ImmutableArrayIterator {
    constructor(_array) {
        this._array = _array;
        this._index = 0;
    }
    next() {
        let _done = this._index < this._array.length;
        let _result = {
            done: _done,
            value: _done ? null : this._array.get(this._index),
        };
        this._index++;
        return _result;
    }
}
class ImmutableArray {
    constructor(_obj) {
        if (_obj instanceof ImmutableArray) {
            this._arr = [..._obj._arr];
        }
        else if (_obj instanceof Array) {
            this._arr = [..._obj];
        }
        else {
            this._arr = [];
        }
    }
    push(_elm) {
        let newIm = new ImmutableArray(this);
        newIm._arr.push(_elm);
        return newIm;
    }
    pop() {
        let newIm = new ImmutableArray(this);
        newIm._arr.pop();
        return newIm;
    }
    get(index) {
        return this._arr[index];
    }
    set(index, elm) {
        let newIm = new ImmutableArray(this);
        newIm._arr[index] = elm;
    }
    slice(begin, end) {
        let newIm = new ImmutableArray(this);
        if (end) {
            newIm._arr = newIm._arr.slice(begin, end);
        }
        else {
            newIm._arr = newIm._arr.slice(begin);
        }
        return newIm;
    }
    resize(size) {
        let newIm = new ImmutableArray(this);
        newIm._arr.length = size;
        return newIm;
    }
    get length() {
        return this._arr.length;
    }
    forEach(_fun) {
        this._arr.forEach(_fun);
    }
    [Symbol.iterator]() {
        return new ImmutableArrayIterator(this);
    }
}
exports.ImmutableArray = ImmutableArray;
//# sourceMappingURL=array.js.map