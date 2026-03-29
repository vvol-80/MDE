"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const fn_1 = require("../util/fn");
const model_1 = require("../model");
const process = require("process");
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
    console.log(tokens);
    return tokens;
}
let tokenizer = new util_1.MarkdownTokenizer();
process.on("message", (msg) => {
    try {
        switch (msg.type) {
            case "tokenizeLine":
                let tokens;
                if (msg.data.content == "") {
                    tokens = [{
                            type: util_1.MarkdownTokenType.Text,
                            text: msg.data.content,
                        }];
                }
                else {
                    let lineStream = new model_1.LineStream(msg.data.content);
                    tokens = renderLine(tokenizer, lineStream, msg.data.state);
                }
                process.send({
                    type: msg.type,
                    data: {
                        id: msg.data.id,
                        token: tokens,
                        tokenizeState: msg.data.state
                    }
                });
                break;
        }
    }
    catch (e) {
        console.log(e);
    }
});
process.on('SIGHUP', () => {
    console.log('Got SIGHUP signal.');
});
//# sourceMappingURL=tokenizer_child.js.map