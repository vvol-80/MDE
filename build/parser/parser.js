"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node = require("./ast");
const stringBuffer_1 = require("../util/stringBuffer");
const EOF = '\0';
class Parser {
    constructor(_model) {
        this._continue = true;
        this._model = _model;
        this._indentStack = new Array();
        this._nodes = new Array();
        this._errors = new Array();
        this._prefixArray = [];
        this._parseState = {
            pos: {
                line: 1, offset: 0
            },
            finished: false,
        };
    }
    nextState() {
        if (this._parseState.pos.offset === this._model.lineAt(this._parseState.pos.line).length - 1) {
            if (this._parseState.pos.line === this._model.linesCount) {
                this._parseState.finished = true;
            }
            else {
                this._parseState.pos.line++;
                this._parseState.pos.offset = 0;
            }
        }
        else {
            this._parseState.pos.offset++;
        }
    }
    isFinished() {
        return this._parseState.finished;
    }
    match(char) {
        return this._lookahead == char;
    }
    lookahead() {
        return this._lookahead;
    }
    nextChar() {
        var _tmp = this._lookahead;
        if (this._parseState.finished)
            throw new Error("end of fine");
        this.nextState();
        this._lookahead = this._model.charAt(this._parseState.pos);
        return _tmp;
    }
    reportError(e, _continue) {
        this._errors.push(e);
        this._continue = _continue;
    }
    beginParsing() {
        var lineList = [];
        while (this.lookahead() !== EOF) {
            lineList.push(this.parseLine());
        }
    }
    eatingSpace() {
        var buf = new stringBuffer_1.StringBuffer();
        while (this.match(' ') || this.match('\t')) {
            buf.push(this.nextChar());
        }
        return buf.getStr();
    }
    parseLine() {
        var prefix = this.eatingSpace();
        this._prefixArray.push(prefix);
        switch (this.lookahead()) {
            case '#':
                return this.parseHeader();
            case '-':
                return this.parseUnorderList();
            case '0':
            case '1':
            case '2':
            case '3':
            case '4':
            case '5':
            case '6':
            case '7':
            case '8':
            case '9':
                return this.parseOrderList();
            default:
                this.reportError(new Error("Unexpected token."), true);
        }
    }
    parseHeader() {
        var levelCount = 0;
        var buf = new stringBuffer_1.StringBuffer();
        if (!this.match('#'))
            this.reportError(new Error("header must begin with \"#\""), true);
        while (this.match('#')) {
            this.nextChar();
            levelCount++;
        }
        while (!this.match('#') && !this.match('\n')) {
            buf.push(this.nextChar());
        }
        while (this.match('#'))
            this.nextChar();
        return new node.HeaderNode(levelCount, buf.getStr());
    }
    parseText() {
        var _node = new node.TextNode();
        var buf = new stringBuffer_1.StringBuffer();
        while (!this.match('\n')) {
            buf.push(this.nextChar());
        }
        _node.children.push(new node.NormalTextNode(buf.getStr()));
        return _node;
    }
    parseOrderList() {
        let _node = new node.ListNode();
        return _node;
    }
    parseUnorderList() {
        let _node = new node.ListNode();
        return _node;
    }
    parseAnchor() {
    }
    parseBlockQuote() {
    }
    parseHTMLElement() {
    }
}
exports.Parser = Parser;
//# sourceMappingURL=parser.js.map