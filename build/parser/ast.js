"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
class Node {
    get beginLine() {
        return this._beginLine;
    }
    get endLine() {
        return this._beginLine;
    }
}
exports.Node = Node;
class TextNode extends Node {
    constructor() {
        super();
        this._children = [];
    }
    get children() {
        return this._children;
    }
}
exports.TextNode = TextNode;
class NormalTextNode extends Node {
    constructor(_text) {
        super();
        this._text = _text;
    }
    get text() {
        return this._text;
    }
}
exports.NormalTextNode = NormalTextNode;
class BoldTextNode extends Node {
    constructor(_text) {
        super();
        this._text = _text;
    }
    get text() {
        return this._text;
    }
}
exports.BoldTextNode = BoldTextNode;
class ItalicTextNode extends Node {
    constructor(_text) {
        super();
        this._text = _text;
    }
    get text() {
        return this._text;
    }
}
exports.ItalicTextNode = ItalicTextNode;
class HeaderNode extends Node {
    constructor(_level, _content) {
        super();
        this._level = _level;
        this._content = _content;
    }
    get level() {
        return this._level;
    }
    get content() {
        return this._content;
    }
}
exports.HeaderNode = HeaderNode;
class ListNode extends Node {
    get isNumbered() {
        return this._isNumbered;
    }
}
exports.ListNode = ListNode;
class HtmlNode extends Node {
    constructor(_content) {
        super();
        this._content = _content;
    }
    get content() {
        return this._content;
    }
}
exports.HtmlNode = HtmlNode;
//# sourceMappingURL=ast.js.map