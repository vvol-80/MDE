"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const text_1 = require("../util/text");
const _1 = require(".");
var TextEditType;
(function (TextEditType) {
    TextEditType[TextEditType["InsertText"] = 0] = "InsertText";
    TextEditType[TextEditType["DeleteText"] = 1] = "DeleteText";
    TextEditType[TextEditType["ReplaceText"] = 2] = "ReplaceText";
})(TextEditType = exports.TextEditType || (exports.TextEditType = {}));
class TextEdit {
    constructor(_type, _rp, _text) {
        this._type = _type;
        if (_text === undefined)
            this._text = null;
        else {
            this._text = _text;
            let _parseLines = null;
            this._linesThunk = () => {
                if (_parseLines === null) {
                    _parseLines = text_1.parseTextToLines(_text);
                    return _parseLines;
                }
                else {
                    return _parseLines;
                }
            };
        }
        if (_type == TextEditType.InsertText && _1.isPosition(_rp)) {
            this._position = _rp;
        }
        else if (_type == TextEditType.ReplaceText && _1.isRange(_rp)) {
            this._range = _rp;
        }
        else if (_type == TextEditType.DeleteText && _1.isRange(_rp)) {
            this._range = _rp;
        }
        else
            throw new Error("Error data input");
    }
    get type() {
        return this._type;
    }
    get range() {
        return this._range;
    }
    get position() {
        return this._position;
    }
    get text() {
        return this._text;
    }
    get lines() {
        return this._linesThunk();
    }
}
exports.TextEdit = TextEdit;
//# sourceMappingURL=textEdit.js.map