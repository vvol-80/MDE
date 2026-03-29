"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var MarkdownTokenType;
(function (MarkdownTokenType) {
    MarkdownTokenType[MarkdownTokenType["Space"] = 0] = "Space";
    MarkdownTokenType[MarkdownTokenType["Hr"] = 1] = "Hr";
    MarkdownTokenType[MarkdownTokenType["Heading1"] = 2] = "Heading1";
    MarkdownTokenType[MarkdownTokenType["Heading2"] = 3] = "Heading2";
    MarkdownTokenType[MarkdownTokenType["Code"] = 4] = "Code";
    MarkdownTokenType[MarkdownTokenType["Table"] = 5] = "Table";
    MarkdownTokenType[MarkdownTokenType["BlockquoteStart"] = 6] = "BlockquoteStart";
    MarkdownTokenType[MarkdownTokenType["ListItemStart"] = 7] = "ListItemStart";
    MarkdownTokenType[MarkdownTokenType["LooseItemStart"] = 8] = "LooseItemStart";
    MarkdownTokenType[MarkdownTokenType["Html"] = 9] = "Html";
    MarkdownTokenType[MarkdownTokenType["Text"] = 10] = "Text";
    MarkdownTokenType[MarkdownTokenType["Bold"] = 11] = "Bold";
    MarkdownTokenType[MarkdownTokenType["Italic"] = 12] = "Italic";
    MarkdownTokenType[MarkdownTokenType["Pre"] = 13] = "Pre";
    MarkdownTokenType[MarkdownTokenType["BoldItalic"] = 14] = "BoldItalic";
    MarkdownTokenType[MarkdownTokenType["HTMLComment"] = 15] = "HTMLComment";
    MarkdownTokenType[MarkdownTokenType["HTMLPunct"] = 16] = "HTMLPunct";
    MarkdownTokenType[MarkdownTokenType["HTMLTag"] = 17] = "HTMLTag";
    MarkdownTokenType[MarkdownTokenType["HTMLAttribute"] = 18] = "HTMLAttribute";
    MarkdownTokenType[MarkdownTokenType["HTMLString"] = 19] = "HTMLString";
    MarkdownTokenType[MarkdownTokenType["SquareBracket"] = 20] = "SquareBracket";
    MarkdownTokenType[MarkdownTokenType["Bracket"] = 21] = "Bracket";
})(MarkdownTokenType = exports.MarkdownTokenType || (exports.MarkdownTokenType = {}));
class MarkdownTokenizeState {
    constructor() {
        this._is_start_of_line = true;
        this._in_pre = false;
        this._in_bold = false;
        this._in_html_tag = false;
        this._in_html_comment = false;
        this._parsed_html_tag = false;
        this._in_italic = false;
        this._is_blockquote = false;
        this._title_level = 0;
    }
    copy() {
        let newObj = new MarkdownTokenizeState();
        newObj._in_bold = this._in_bold;
        newObj._in_italic = this._in_italic;
        newObj._in_pre = this._in_pre;
        newObj._in_html_comment = this._in_html_comment;
        newObj._in_html_tag = this._in_html_tag;
        newObj._parsed_html_tag = this._parsed_html_tag;
        return newObj;
    }
    get isStartOfLine() { return this._is_start_of_line; }
    set isStartOfLine(v) { this._is_start_of_line = v; }
    get parsedHtmlTag() { return this._parsed_html_tag; }
    set parsedHtmlTag(v) { this._parsed_html_tag = v; }
    get inPre() { return this._in_pre; }
    set inPre(v) { this._in_pre = v; }
    get inBold() { return this._in_bold; }
    set inBold(v) { this._in_bold = v; }
    get inHtmlTag() { return this._in_html_tag; }
    set inHtmlTag(v) { this._in_html_tag = v; }
    get inHtmlComment() { return this._in_html_comment; }
    set inHtmlComment(v) { this._in_html_comment = v; }
    get inItalic() { return this._in_italic; }
    set inItalic(v) { this._in_italic = v; }
    get isBlockquote() { return this._is_blockquote; }
    set isBlockquote(v) { this._is_blockquote = v; }
    get titleLevel() { return this._title_level; }
    set titleLevel(v) { this._title_level = v; }
}
exports.MarkdownTokenizeState = MarkdownTokenizeState;
class MarkdownTokenizer {
    startState() {
        return new MarkdownTokenizeState();
    }
    tokenize(stream, state) {
        if (state.inHtmlComment) {
            let endComment = /^-->/;
            while (!stream.eol() && !stream.match(endComment, false)) {
                stream.next();
            }
            if (stream.match(endComment, true)) {
                state.inHtmlComment = false;
            }
            return MarkdownTokenType.HTMLComment;
        }
        else if (state.inHtmlTag) {
            stream.eatWhile();
            if (!state.parsedHtmlTag) {
                if (stream.match(/^\w+/, true)) {
                    state.parsedHtmlTag = true;
                    return MarkdownTokenType.HTMLTag;
                }
                else {
                    stream.skipToEnd();
                    return MarkdownTokenType.Text;
                }
            }
            else {
                if (stream.match(/^\w+/, true)) {
                    return MarkdownTokenType.HTMLAttribute;
                }
                else if (stream.match(/^=/, true)) {
                    return MarkdownTokenType.Text;
                }
                else if (stream.match(/^"/, false)) {
                    while (!stream.eol() && !stream.match(/^[^\\]"/, true)) {
                        stream.next();
                    }
                    if (stream.current() === "")
                        stream.next();
                    return MarkdownTokenType.HTMLString;
                }
                else if (stream.match(/^>/, true)) {
                    state.inHtmlTag = false;
                    return MarkdownTokenType.HTMLPunct;
                }
            }
            stream.skipToEnd();
            return MarkdownTokenType.Text;
        }
        if (stream.match(/^\\(\\|`|\*|_|\{|\}|\[|\]|\(|\)|#|\+|-|.|!)/, true)) {
            return MarkdownTokenType.Text;
        }
        if (state.isStartOfLine) {
            stream.eatWhile();
            if (stream.match(/^>/, true))
                return MarkdownTokenType.BlockquoteStart;
            let titleRegex = /^(#{1,6})/;
            if (stream.match(/^( *[-*_]){3,}/, true)) {
                return MarkdownTokenType.Hr;
            }
            else if (stream.match(titleRegex, true)) {
                state.inPre = false;
                state.inBold = false;
                state.inItalic = false;
                stream.skipToEnd();
                let match = titleRegex.exec(stream.current());
                if (match[0].length === 1) {
                    return MarkdownTokenType.Heading1;
                }
                else {
                    return MarkdownTokenType.Heading2;
                }
            }
            else if (stream.match(/^-([^-]+|$)/, false)) {
                stream.next();
                return MarkdownTokenType.ListItemStart;
            }
            else if (stream.match(/^\+([^\+]+|$)/, false)) {
                stream.next();
                return MarkdownTokenType.ListItemStart;
            }
            else if (stream.match(/^\d+\./, false)) {
                stream.eat(/^\d+/);
                return MarkdownTokenType.ListItemStart;
            }
            state.isStartOfLine = false;
        }
        if (state.inBold) {
            while (stream.skipTo("*") || stream.skipTo("_")) {
                if (stream.match(/^(\*\*|__)/, true)) {
                    state.inBold = false;
                    return MarkdownTokenType.Bold;
                }
                else {
                    stream.next();
                }
            }
            stream.skipToEnd();
            return MarkdownTokenType.Bold;
        }
        else if (state.inItalic) {
            if (stream.skipTo("*") || stream.skipTo("_")) {
                stream.next();
                state.inItalic = false;
            }
            else
                stream.skipToEnd();
            return MarkdownTokenType.Italic;
        }
        else if (state.inPre) {
            while (!stream.eol()) {
                if (stream.match(/^`+/, true)) {
                    state.inPre = false;
                    return MarkdownTokenType.Pre;
                }
                else if (stream.match(/^"("|(\\"|[^"])*")/, true) ||
                    stream.match(/^'('|(\\'|[^'])*')/, true)) {
                }
                stream.next();
            }
            return MarkdownTokenType.Pre;
        }
        else {
            if (stream.match(/^(\*\*|__)/, true)) {
                state.inBold = true;
                return MarkdownTokenType.Bold;
            }
            else if (stream.match(/^(\*|_)/, true)) {
                state.inItalic = true;
                return MarkdownTokenType.Italic;
            }
            else if (stream.match(/^`+/, true)) {
                state.inPre = true;
                return MarkdownTokenType.Pre;
            }
            else if (stream.match(/^<!--/, true)) {
                state.inHtmlComment = true;
                return MarkdownTokenType.HTMLComment;
            }
            else if (stream.match(/^<\/*/, true)) {
                state.inHtmlTag = true;
                state.parsedHtmlTag = false;
                return MarkdownTokenType.HTMLPunct;
            }
            else if (stream.match(/^!\[[^\]]*\]\([^\)]*\)/, false)) {
                stream.next();
                return MarkdownTokenType.Text;
            }
            else if (stream.match(/^\[[^\]]*\]\([^\)]*\)/, false)) {
                stream.next();
                return MarkdownTokenType.SquareBracket;
            }
            else if (stream.match(/^\]\([^\)]*\)/, false)) {
                stream.next();
                return MarkdownTokenType.SquareBracket;
            }
        }
        stream.next();
        return MarkdownTokenType.Text;
    }
    copyState(state) {
        return state.copy();
    }
}
exports.MarkdownTokenizer = MarkdownTokenizer;
//# sourceMappingURL=markdownTokenizer.js.map