"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var LineChangedType;
(function (LineChangedType) {
    LineChangedType[LineChangedType["Insert"] = 0] = "Insert";
    LineChangedType[LineChangedType["Delete"] = 1] = "Delete";
})(LineChangedType = exports.LineChangedType || (exports.LineChangedType = {}));
class LineModel {
    constructor(_num, _t) {
        this._number = _num | 0;
        this._text = _t;
    }
    charAt(offset) {
        return this._text.charAt(offset);
    }
    insert(index, content) {
        if (index < 0 || index > this._text.length)
            throw new Error("Illegal input data when inserting text to LineModel");
        if (index === this._text.length) {
            if (this._text[this._text.length - 1] == '\n') {
                throw new Error("You cannot add charactors after linebreaker.");
            }
            this._text = this._text + content;
        }
        else {
            let before = this._text.slice(0, index);
            let after = this._text.slice(index);
            this._text = before + content + after;
        }
    }
    append(content) {
        this._text = this._text + content;
    }
    delete(begin, end) {
        if (this._text[this._text.length - 1] == '\n' && end >= this._text.length)
            throw new Error("You can not delete the linebreak");
        let before = this._text.slice(0, begin);
        let deleted = this._text.slice(begin, end);
        let after = this._text.slice(end);
        this._text = before + after;
    }
    deleteToEnd(offset) {
        if (offset >= this._text.length)
            throw new Error("Index out of range.");
        if (this._text[this._text.length - 1] == '\n') {
            this._text = this._text.slice(0, offset) + '\n';
        }
        else {
            this._text = this._text.slice(0, offset);
        }
    }
    report() {
        return this._text;
    }
    isEndswithLinebreak() {
        return this._text[this._text.length - 1] == '\n';
    }
    get firstChar() {
        return this._text.charAt(0);
    }
    get lastChar() {
        return this._text.charAt(this._text.length - 1);
    }
    get firstCharPosition() {
        return {
            line: this._number,
            offset: 0,
        };
    }
    get lastCharPosition() {
        return {
            line: this._number,
            offset: this.text.length - 1
        };
    }
    get text() {
        return this._text;
    }
    set text(_t) {
        this._text = _t;
    }
    get number() {
        return this._number;
    }
    set number(num) {
        this._number = num;
    }
    get length() {
        return this._text.length;
    }
}
exports.LineModel = LineModel;
//# sourceMappingURL=lineModel.js.map