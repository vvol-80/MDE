"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class DequeNode {
    constructor() {
        this._prev = null;
        this._next = null;
    }
    set value(v) {
        this._value = v;
    }
    get value() {
        return this._value;
    }
    set prev(v) {
        this._prev = v;
    }
    get prev() {
        return this._prev;
    }
    set next(v) {
        this._next = v;
    }
    get next() {
        return this._next;
    }
}
class Deque {
    constructor(arr) {
        this.begin = null;
        this.end = null;
        this._size = 0;
        if (arr) {
            arr.forEach((obj) => {
                this.push_back(obj);
            });
        }
    }
    push_back(v) {
        var new_node = new DequeNode();
        new_node.value = v;
        if (this.end === null) {
            this.begin = this.end = new_node;
        }
        else {
            this.end.next = new_node;
            new_node.prev = this.end;
            this.end = new_node;
        }
        this._size++;
    }
    push_front(v) {
        var new_node = new DequeNode();
        new_node.value = v;
        if (this.begin === null) {
            this.begin = this.end = new_node;
        }
        else {
            this.begin.prev = new_node;
            new_node.next = this.begin;
            this.begin = new_node;
        }
        this._size++;
    }
    pop_back() {
        if (this.end === null) {
            throw new Error("The deque is emtpy.");
        }
        var last = this.end;
        this.end = this.end.prev;
        if (this.end !== null) {
            this.end.next = null;
        }
        else {
            this.begin = null;
        }
        this._size--;
        return last.value;
    }
    pop_front() {
        if (this.end === null) {
            throw new Error("The deque is emtpy.");
        }
        var first = this.begin;
        this.begin = this.begin.next;
        if (this.begin !== null) {
            this.begin.prev = null;
        }
        else {
            this.end = null;
        }
        this._size--;
        return first.value;
    }
    size() {
        return this._size;
    }
    empty() {
        return this._size == 0;
    }
}
exports.Deque = Deque;
class PopAllQueue extends Deque {
    constructor() {
        super();
    }
    popAll() {
        let arr = new Array();
        while (!this.empty()) {
            arr.push(this.pop_back());
        }
        return arr;
    }
}
exports.PopAllQueue = PopAllQueue;
//# sourceMappingURL=queue.js.map