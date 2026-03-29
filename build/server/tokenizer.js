"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Electron = require("electron");
const util_1 = require("../util");
const fn_1 = require("../util/fn");
const model_1 = require("../model");
function renderLine(tokenizer, stream, state) {
    let tokens = [];
    while (!stream.eol()) {
        stream.setCurrentTokenIndex();
        let currentType = tokenizer.tokenize(stream, state);
        let currentText = stream.current();
        if (currentText == "")
            throw new Error("Null text");
        let previous = fn_1.last(tokens);
        if (previous && previous.type === currentType) {
            previous.text += currentText;
        }
        else {
            tokens.push({
                type: currentType,
                text: currentText,
            });
        }
    }
    return tokens;
}
function initializeMarkdownTokenizerService() {
    let tokenizer = new util_1.MarkdownTokenizer();
    Electron.ipcMain.on("tokenizeLine", (event, id, state, content) => {
        let tokens;
        if (content == "") {
            tokens = [{
                    type: util_1.MarkdownTokenType.Text,
                    text: content,
                }];
        }
        else {
            let lineStream = new model_1.LineStream(content);
            tokens = renderLine(tokenizer, lineStream, state);
        }
        event.sender.send("tokenizeLine-reply", id, tokens, state);
    });
}
exports.initializeMarkdownTokenizerService = initializeMarkdownTokenizerService;
//# sourceMappingURL=tokenizer.js.map