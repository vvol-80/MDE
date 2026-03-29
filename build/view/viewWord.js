"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const typescript_domhelper_1 = require("typescript-domhelper");
function addClass(elm, className) {
    elm.classList.add(className);
}
class WordView {
    constructor(_text, tokenType = util_1.MarkdownTokenType.Text) {
        this._dom = null;
        if (typeof _text == "string")
            this._text = _text;
        else if (_text instanceof WordView) {
            this._text = _text._text;
            this._tokenType = _text._tokenType;
        }
        this._tokenType = tokenType;
        this._dom = typescript_domhelper_1.elem("span");
        let _node = document.createTextNode(this._text);
        this._dom.appendChild(_node);
        switch (this._tokenType) {
            case util_1.MarkdownTokenType.Heading1:
                addClass(this._dom, "mde-word-h1");
                break;
            case util_1.MarkdownTokenType.Heading2:
                addClass(this._dom, "mde-word-h2");
                break;
            case util_1.MarkdownTokenType.Bold:
                addClass(this._dom, "mde-word-bold");
                break;
            case util_1.MarkdownTokenType.Italic:
                addClass(this._dom, "mde-word-italic");
                break;
            case util_1.MarkdownTokenType.Pre:
                addClass(this._dom, "mde-word-pre");
                break;
            case util_1.MarkdownTokenType.ListItemStart:
                addClass(this._dom, "mde-word-listItemStart");
                break;
            case util_1.MarkdownTokenType.BlockquoteStart:
                addClass(this._dom, "mde-word-blockquoteStart");
                break;
            case util_1.MarkdownTokenType.HTMLPunct:
                addClass(this._dom, "mde-word-htmlPunct");
                break;
            case util_1.MarkdownTokenType.HTMLComment:
                addClass(this._dom, "mde-word-htmlComment");
                break;
            case util_1.MarkdownTokenType.HTMLTag:
                addClass(this._dom, "mde-word-htmlTag");
                break;
            case util_1.MarkdownTokenType.HTMLAttribute:
                addClass(this._dom, "mde-word-htmlAttribute");
                break;
            case util_1.MarkdownTokenType.HTMLString:
                addClass(this._dom, "mde-word-htmlString");
                break;
            case util_1.MarkdownTokenType.SquareBracket:
                addClass(this._dom, "mde-word-squareBracket");
                break;
        }
    }
    getCoordinate(offset) {
        if (offset > this.length)
            throw new Error("Index out of range. offset:" + offset);
        if (this._text.length === 0) {
            let rect = this._dom.getBoundingClientRect();
            return {
                x: rect.left,
                y: rect.top,
            };
        }
        let domRange = document.createRange();
        domRange.setStart(this._dom.firstChild, offset);
        domRange.setEnd(this._dom.firstChild, offset);
        let rect = domRange.getBoundingClientRect();
        return {
            x: rect.left,
            y: rect.top,
        };
    }
    element() {
        return this._dom;
    }
    appendTo(elm) {
        elm.appendChild(this._dom);
    }
    get length() {
        return this._text.length;
    }
    get text() {
        return this._text;
    }
    get tokenType() {
        return this._tokenType;
    }
}
exports.WordView = WordView;
//# sourceMappingURL=viewWord.js.map