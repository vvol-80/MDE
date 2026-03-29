"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class LineStream {
    constructor(text) {
        this._index = 0;
        this._curren_token_index = 0;
        this._text = text;
    }
    eol() {
        return this._index >= this._text.length;
    }
    sol() {
        return this._index === 0;
    }
    peek() {
        let next_index = this._index;
        return next_index >= this._text.length ?
            null : this._text.charAt(next_index);
    }
    next() {
        let next_index = this._index++;
        return next_index >= this._text.length ?
            null : this._text.charAt(next_index);
    }
    eat(match) {
        if (typeof match == "string") {
            return this.peek() == match ? match : undefined;
        }
        else if (match instanceof RegExp) {
            let substring = this._text.slice(this._index);
            let result = match.exec(substring);
            if (result) {
                this._index += result[0].length;
                return result[0];
            }
            return undefined;
        }
        else if (typeof match == "function") {
            return match(this.peek()) ? this.next() : undefined;
        }
        else {
            throw new Error("Type error:" + typeof match);
        }
    }
    eatWhile() {
        if (this.peek() != "\t" && this.peek() != " ")
            return false;
        while (this.peek() == " " || this.peek() == "\t")
            this.next();
        return true;
    }
    eatSpace() {
        if (this.peek() != " ")
            return false;
        while (this.peek() == " ")
            this.next();
        return true;
    }
    skipToEnd() {
        this._index = this._text.length;
    }
    skipTo(ch) {
        let index = this._index;
        for (let index = this._index; index < this._text.length; index++) {
            if (this._text.charAt(index) == ch) {
                this._index = index;
                return true;
            }
        }
        return false;
    }
    match(pattern, consume, caseFold) {
        if (typeof pattern == "string") {
            for (let i = 0; i < pattern.length; i++) {
                if (this._text.charAt(this._index + i) != pattern.charAt(i)) {
                    return false;
                }
            }
            if (consume)
                this._index += pattern.length;
            return true;
        }
        else if (pattern instanceof RegExp) {
            let substring = this._text.slice(this._index);
            let result = pattern.exec(substring);
            if (result) {
                if (consume) {
                    this._index += result[0].length;
                }
                return result;
            }
            return false;
        }
        else {
            throw new Error("Type error:" + typeof pattern);
        }
    }
    backUp(num) {
        if (this._index - num < 0)
            this._index = 0;
        else
            this._index -= num;
    }
    column() {
        let _col = 0;
        let char;
        do {
            char = this._text.charAt(this._index + _col);
            _col++;
        } while (char == " " || char == "\t");
        return _col;
    }
    indentation() {
        let _col = 0;
        let char;
        do {
            char = this._text.charAt(_col);
            _col++;
        } while (char == " " || char == "\t");
        return _col;
    }
    setCurrentTokenIndex() {
        this._curren_token_index = this._index;
    }
    current() {
        return this._text.slice(this._curren_token_index, this._index);
    }
}
exports.LineStream = LineStream;
class TextModelStream {
    constructor(_model, _line) {
        this._model = _model;
        this._line = _line;
        this._lineModel = this._model.lineAt(_line);
        this._index = 0;
    }
    eol() {
        return this._index >= this._lineModel.length;
    }
    sol() {
        return this._index == 0;
    }
    peek() {
        let next_index = this._index + 1;
        return next_index >= this._lineModel.length ?
            null : this._lineModel.charAt(next_index);
    }
    next() {
        let next_index = ++this._index;
        return next_index >= this._lineModel.length ?
            null : this._lineModel.charAt(next_index);
    }
    eat(match) {
        throw new Error("Not implmented.");
    }
    eatWhile() {
        throw new Error("Not implmented.");
    }
    eatSpace() {
        throw new Error("Not implmented.");
    }
    skipToEnd() {
        this._index = this._lineModel.length;
    }
    skipTo(ch) {
        throw new Error("Not implmented.");
    }
    match(pattern, consume, caseFold) {
        throw new Error("Not implmented.");
    }
    backUp(n) {
        throw new Error("Not implmented.");
    }
    column() {
        throw new Error("Not implmented.");
    }
    indentation() {
        throw new Error("Not implmented.");
    }
    current() {
        throw new Error("Not implmented.");
    }
}
exports.TextModelStream = TextModelStream;
//# sourceMappingURL=lineStream.js.map