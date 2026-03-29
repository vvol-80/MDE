"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const model_1 = require("../model");
class HistoryHandler {
    constructor(limitSize) {
        this._undo_history = new util_1.Deque();
        this._redo_history = new util_1.Deque();
        this._limit_size = limitSize ? limitSize : 10;
    }
    pushUndo(textEdit) {
        this.push(this._undo_history, textEdit);
    }
    popUndo() {
        return this.pop(this._undo_history);
    }
    pushRedo(textEdit) {
        this.push(this._redo_history, textEdit);
    }
    popRedo() {
        return this.pop(this._redo_history);
    }
    push(deque, textEdit) {
        if (deque.size() === this._limit_size)
            deque.pop_front();
        if (deque.empty()) {
            deque.push_back(textEdit);
        }
        else {
            let previous = deque.pop_back();
            if (textEdit.type === model_1.TextEditType.DeleteText &&
                previous.type === model_1.TextEditType.DeleteText &&
                model_1.PositionUtil.equalPostion(previous.range.end, textEdit.range.begin)) {
                let tmp = new model_1.TextEdit(model_1.TextEditType.DeleteText, {
                    begin: model_1.PositionUtil.clonePosition(previous.range.begin),
                    end: model_1.PositionUtil.clonePosition(textEdit.range.end),
                });
                deque.push_back(tmp);
            }
            else {
                deque.push_back(previous);
                deque.push_back(textEdit);
            }
        }
    }
    pop(deque) {
        return deque.empty() ? null : deque.pop_back();
    }
}
exports.HistoryHandler = HistoryHandler;
//# sourceMappingURL=historyHandler.js.map