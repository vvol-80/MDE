"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var stringBuffer_1 = require("./stringBuffer");
exports.StringBuffer = stringBuffer_1.StringBuffer;
var set_1 = require("./set");
exports.mergeSet = set_1.mergeSet;
var domWrapper_1 = require("./domWrapper");
exports.DomWrapper = domWrapper_1.DomWrapper;
var queue_1 = require("./queue");
exports.Deque = queue_1.Deque;
var host_1 = require("./host");
exports.Host = host_1.Host;
var ticktock_1 = require("./ticktock");
exports.TickTockUtil = ticktock_1.TickTockUtil;
var keyCode_1 = require("./keyCode");
exports.KeyCode = keyCode_1.KeyCode;
var markdownTokenizer_1 = require("./markdownTokenizer");
exports.MarkdownTokenType = markdownTokenizer_1.MarkdownTokenType;
exports.MarkdownTokenizeState = markdownTokenizer_1.MarkdownTokenizeState;
exports.MarkdownTokenizer = markdownTokenizer_1.MarkdownTokenizer;
var i18n_1 = require("./i18n");
exports.i18n = i18n_1.i18n;
function StringFormat(src, ...args) {
    for (var i = 0; i < args.length; i++) {
        let re = new RegExp('\\{' + (i) + '\\}', 'gm');
        src = src.replace(re, args[i]);
    }
    return src;
}
exports.StringFormat = StringFormat;
function insertBreakAtPoint(e) {
    let range = document.caretRangeFromPoint(e.pageX, e.pageY);
    let textNode = range.startContainer;
    let offset = range.startOffset;
    return offset;
}
exports.insertBreakAtPoint = insertBreakAtPoint;
var ClassHelper;
(function (ClassHelper) {
    function applyMixins(derivedCtor, baseCtors) {
        baseCtors.forEach(baseCtor => {
            Object.getOwnPropertyNames(baseCtor.prototype).forEach(name => {
                derivedCtor.prototype[name] = baseCtor.prototype[name];
            });
        });
    }
    ClassHelper.applyMixins = applyMixins;
})(ClassHelper = exports.ClassHelper || (exports.ClassHelper = {}));
//# sourceMappingURL=index.js.map