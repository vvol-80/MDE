"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const stringBuffer_1 = require("./stringBuffer");
function parseTextToLines(content) {
    var lines = new Array();
    var buf = new stringBuffer_1.StringBuffer();
    if (content.length == 0) {
        lines.push("");
    }
    else {
        for (let i = 0; i < content.length; ++i) {
            if (content[i] === '\n') {
                if (content[i + 1] === '\r') {
                    ++i;
                }
                buf.push('\n');
                lines.push(buf.getStr());
                buf = new stringBuffer_1.StringBuffer();
            }
            else if (content[i] === '\r') {
                if (content[i + 1] == '\n') {
                    ++i;
                }
                buf.push('\n');
                lines.push(buf.getStr());
                buf = new stringBuffer_1.StringBuffer();
            }
            else {
                buf.push(content.charAt(i));
            }
        }
        if (buf.length > 0) {
            lines.push(buf.getStr());
            buf = null;
        }
    }
    if (lines.length > 0) {
        let lastLine = lines[lines.length - 1];
        if (lastLine[lastLine.length - 1] == "\n") {
            lines.push("");
        }
    }
    return lines;
}
exports.parseTextToLines = parseTextToLines;
//# sourceMappingURL=text.js.map