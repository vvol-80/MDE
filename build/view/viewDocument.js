"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const viewLine_1 = require("./viewLine");
const model_1 = require("../model");
const controller_1 = require("../controller");
const util_1 = require("../util");
const typescript_domhelper_1 = require("typescript-domhelper");
const errors_1 = require("../util/errors");
const fn_1 = require("../util/fn");
const viewSelection_1 = require("./viewSelection");
const electron_1 = require("electron");
const events_1 = require("./events");
const Collection = require("typescript-collections");
function setHeight(elm, h) {
    elm.style.height = h + "px";
}
class NullElement extends util_1.DomWrapper.ResizableElement {
}
var RenderState;
(function (RenderState) {
    RenderState[RenderState["Null"] = 0] = "Null";
    RenderState[RenderState["PlainText"] = 1] = "PlainText";
    RenderState[RenderState["Colored"] = 2] = "Colored";
})(RenderState || (RenderState = {}));
class DocumentView extends util_1.DomWrapper.AbsoluteElement {
    constructor(allowMultiselections = false) {
        super("div", "mde-document unselectable");
        this._model = null;
        this._mouse_pressed = false;
        this._ctrl_pressed = false;
        this._compositing = false;
        this._selection_manger = null;
        this._waiting_times = 0;
        this._showLineNumber = true;
        this._tokenizer = new util_1.MarkdownTokenizer();
        this._render_queue = new Collection.PriorityQueue();
        this._allow_multiselections = allowMultiselections;
        this._entries = [{
                renderState: RenderState.Null,
                tokenizeState: this._tokenizer.startState(),
            }];
        this._lines = [];
        let absPosGetter = (pos) => {
            let clientCo = this.getCoordinate(pos);
            let rect = this._dom.getBoundingClientRect();
            clientCo.x -= rect.left;
            clientCo.y += this._dom.scrollTop;
            return clientCo;
        };
        this._selection_manger = new viewSelection_1.SelectionManager(viewLine_1.LineView.DefaultLeftMarginWidth, this.width, absPosGetter, DocumentView.CursorBlinkingInternal);
        this._selection_manger.appendTo(this._dom);
        this._selection_manger.on("keydown", (evt) => { this.handleSelectionKeydown(evt); });
        this._selection_manger.on("compositionstart", (evt) => { this.handleSelectionCompositionStart(evt); });
        this._selection_manger.on("compositionupdate", (evt) => { this.handleSelectionCompositionUpdate(evt); });
        this._selection_manger.on("compositionend", (evt) => { this.handleSelectionCompositionEnd(evt); });
        this.on("contextmenu", (evt) => { this.handleContextMenu(evt); });
        this._container = typescript_domhelper_1.Dom.Div("mde-document-container");
        this._dom.appendChild(this._container);
        this._nullArea = new NullElement("div", "mde-document-null");
        this._nullArea.appendTo(this._dom);
        this.on("mouseup", (evt) => { this.handleDocMouseUp(evt); });
        this.on("mousedown", (evt) => { this.handleDocMouseDown(evt); });
        this._window_mousemove_handler = (evt) => { this.handleWindowMouseMove(evt); };
        this._window_mouseup_handler = (evt) => { this.handleWindowMouseUp(evt); };
        this._window_keydown_handler = (evt) => { this.handleWindowKeydown(evt); };
        this._window_keyup_handler = (evt) => { this.handleWindowKeyup(evt); };
        this.bindingEvent();
    }
    initRenderQueue() {
        this._render_queue = new Collection.PriorityQueue((a, b) => {
            return a - b;
        });
    }
    bind(model) {
        this._model = model;
        this._history_handler = new controller_1.HistoryHandler();
        this._lines[0] = null;
        this._model.forEach((line) => {
            var vl = new viewLine_1.LineView(line.number);
            this._lines[line.number] = vl;
            this._container.appendChild(vl.element());
            vl.renderPlainText(line.text);
        });
        this.renderLineImd(1);
        if (this._model.linesCount > 1)
            this.enqueueRender(2);
        setTimeout(() => {
            this._nullArea.height = this._dom.clientHeight / 2;
            this._scroll_height = this._dom.scrollHeight;
            this.selectionManager.clearAll();
            this.selectionManager.beginSelect({
                line: 1,
                offset: 0
            });
            this.selectionManager.endSelecting();
            this.selectionManager.focus();
        }, 5);
    }
    unbind() {
        this._selection_manger.clearAll();
        this._history_handler = null;
        this._lines.forEach((e) => {
            if (e) {
                e.dispose();
                e.remove();
            }
        });
        this._lines = [null];
        this._model = null;
    }
    applyTextEdit(textEdit) {
        let result = this._model.applyRevocableTextEdit(textEdit);
        this._history_handler.pushUndo(result.reverse);
        this.render(this.calculateRenderLines(textEdit));
        return result.pos;
    }
    bindingEvent() {
        window.addEventListener("mousemove", this._window_mousemove_handler, true);
        window.addEventListener("mouseup", this._window_mouseup_handler, true);
        window.addEventListener("keydown", this._window_keydown_handler, true);
        window.addEventListener("keyup", this._window_keyup_handler, true);
    }
    handleContextMenu(evt) {
        evt.preventDefault();
        let options = [
            {
                label: util_1.i18n.getString("contextmenu.cut"),
                accelerator: "Control+X",
                click: () => { this.cutToClipboard(); }
            },
            {
                label: util_1.i18n.getString("contextmenu.copy"),
                accelerator: "Control+C",
                click: () => { this.copyToClipboard(); }
            },
            {
                label: util_1.i18n.getString("contextmenu.paste"),
                accelerator: "Control+V",
                click: () => { this.pasteToDocument(); }
            },
            {
                type: "separator",
            },
            {
                label: util_1.i18n.getString("contextmenu.selectAll"),
                accelerator: "Control+A",
                click: () => { this.selectAll(); }
            },
        ];
        let menu = electron_1.remote.Menu.buildFromTemplate(options);
        menu.popup(electron_1.remote.getCurrentWindow());
    }
    copyToClipboard() {
        if (this._selection_manger.length > 0) {
            let majorSelection = this._selection_manger.selectionAt(0);
            if (majorSelection.collapsed) {
                let end = {
                    line: majorSelection.beginPosition.line,
                    offset: majorSelection.beginPosition.offset + 1,
                };
                let text = this._model.report({
                    begin: model_1.PositionUtil.clonePosition(majorSelection.beginPosition),
                    end: end,
                });
                electron_1.clipboard.writeText(text);
            }
            else {
                majorSelection.normalize();
                let beginPos = majorSelection.beginPosition, endPos = majorSelection.endPosition;
                let text = this._model.report({ begin: beginPos, end: endPos });
                electron_1.clipboard.writeText(text);
            }
        }
    }
    pasteToDocument() {
        if (this._selection_manger.length > 0) {
            let majorSelection = this._selection_manger.selectionAt(0);
            let textContent = electron_1.clipboard.readText();
            let textEdit, renderOption;
            if (majorSelection.collapsed) {
                textEdit = new model_1.TextEdit(model_1.TextEditType.InsertText, majorSelection.beginPosition, textContent);
            }
            else {
                textEdit = new model_1.TextEdit(model_1.TextEditType.ReplaceText, {
                    begin: majorSelection.beginPosition,
                    end: majorSelection.endPosition,
                }, textContent);
            }
            let result = this._model.applyRevocableTextEdit(textEdit);
            renderOption = this.calculateRenderLines(textEdit);
            this.render(renderOption);
            this._history_handler.pushUndo(result.reverse);
            viewSelection_1.moveSelectionTo(majorSelection, result.pos);
        }
    }
    cutToClipboard() {
        if (this._selection_manger.length > 0) {
            let majorSelection = this._selection_manger.selectionAt(0);
            let range;
            if (majorSelection.collapsed) {
                let end = {
                    line: majorSelection.beginPosition.line,
                    offset: majorSelection.beginPosition.offset + 1,
                };
                range = {
                    begin: model_1.PositionUtil.clonePosition(majorSelection.beginPosition),
                    end: end
                };
            }
            else {
                range = {
                    begin: model_1.PositionUtil.clonePosition(majorSelection.beginPosition),
                    end: model_1.PositionUtil.clonePosition(majorSelection.endPosition),
                };
            }
            let textContent = this._model.report(range);
            let textEdit = new model_1.TextEdit(model_1.TextEditType.DeleteText, range);
            let result = this._model.applyRevocableTextEdit(textEdit);
            let renderOption = this.calculateRenderLines(textEdit);
            this.render(renderOption);
            this._history_handler.pushUndo(result.reverse);
            viewSelection_1.moveSelectionTo(majorSelection, result.pos);
            electron_1.clipboard.writeText(textContent);
        }
    }
    toggleLineNumber() {
        if (this._showLineNumber == true) {
            this._showLineNumber = false;
        }
        else {
            this._showLineNumber = true;
        }
        this._lines.forEach((line) => {
            if (line !== null) {
                line.showLineNumber = this._showLineNumber;
            }
        });
    }
    handleSelectionKeydown(evt) {
        if (evt.ctrlKey && evt.shiftKey) {
            evt.preventDefault();
            switch (evt.which) {
                case util_1.KeyCode.$Z:
                    this.redo();
                    break;
            }
            return;
        }
        if (evt.ctrlKey) {
            evt.preventDefault();
            switch (evt.which) {
                case util_1.KeyCode.$C:
                    this.copyToClipboard();
                    break;
                case util_1.KeyCode.$X:
                    this.cutToClipboard();
                    break;
                case util_1.KeyCode.$V:
                    this.pasteToDocument();
                    break;
                case util_1.KeyCode.$Z:
                    this.undo();
                    break;
                case util_1.KeyCode.$A:
                    this.selectAll();
                    break;
            }
            return;
        }
        setTimeout(() => {
            let majorSelection = this._selection_manger.selectionAt(0);
            if (!this._compositing) {
                switch (evt.which) {
                    case util_1.KeyCode.Delete:
                        if (majorSelection.collapsed) {
                            let currentLineLength = this._model.lineAt(majorSelection.beginPosition.line).length;
                            if (this._model.lineAt(majorSelection.beginPosition.line).text.charAt(currentLineLength - 1) == "\n")
                                currentLineLength--;
                            let endPosition;
                            if (majorSelection.beginPosition.offset < currentLineLength) {
                                endPosition = {
                                    line: majorSelection.beginPosition.line,
                                    offset: majorSelection.beginPosition.offset + 1,
                                };
                            }
                            else if (majorSelection.beginPosition.line < this._model.linesCount) {
                                endPosition = {
                                    line: majorSelection.beginPosition.line + 1,
                                    offset: 0
                                };
                            }
                            else
                                return;
                            let textEdit = new model_1.TextEdit(model_1.TextEditType.DeleteText, {
                                begin: model_1.PositionUtil.clonePosition(majorSelection.beginPosition),
                                end: endPosition,
                            });
                            let result = this._model.applyRevocableTextEdit(textEdit);
                            this.render(this.calculateRenderLines(textEdit));
                            this._history_handler.pushUndo(result.reverse);
                            viewSelection_1.moveSelectionTo(majorSelection, result.pos);
                        }
                        else {
                            let textEdit = new model_1.TextEdit(model_1.TextEditType.DeleteText, {
                                begin: majorSelection.beginPosition,
                                end: majorSelection.endPosition
                            });
                            let result = this._model.applyRevocableTextEdit(textEdit);
                            this.render(this.calculateRenderLines(textEdit));
                            this._history_handler.pushUndo(result.reverse);
                            viewSelection_1.moveSelectionTo(majorSelection, result.pos);
                        }
                        break;
                    case util_1.KeyCode.UpArrow:
                        if (majorSelection.collapsed) {
                            let line = majorSelection.beginPosition.line;
                            if (line > 1) {
                                let currentOffset = majorSelection.beginPosition.offset, previousLength = this._model.lineAt(line - 1).length;
                                majorSelection.beginPosition = majorSelection.endPosition = {
                                    line: line - 1,
                                    offset: currentOffset > previousLength ? previousLength - 1 : currentOffset,
                                };
                                majorSelection.repaint();
                            }
                        }
                        else
                            majorSelection.leftCollapse();
                        break;
                    case util_1.KeyCode.DownArrow:
                        if (majorSelection.collapsed) {
                            let line = majorSelection.beginPosition.line;
                            if (line < this._model.linesCount) {
                                let currentOffset = majorSelection.beginPosition.offset, nextLength = this._model.lineAt(line + 1).length;
                                majorSelection.beginPosition = majorSelection.endPosition = {
                                    line: line + 1,
                                    offset: currentOffset > nextLength ?
                                        (nextLength > 0 ? nextLength - 1 : 0) : currentOffset,
                                };
                                majorSelection.repaint();
                            }
                        }
                        else
                            majorSelection.rightCollapse();
                        break;
                    case util_1.KeyCode.LeftArrow:
                        if (majorSelection.collapsed) {
                            let offset = majorSelection.beginPosition.offset;
                            majorSelection.beginPosition = majorSelection.endPosition = {
                                line: majorSelection.beginPosition.line,
                                offset: offset > 0 ? offset - 1 : 0,
                            };
                            majorSelection.repaint();
                        }
                        else
                            majorSelection.leftCollapse();
                        break;
                    case util_1.KeyCode.RightArrow:
                        if (majorSelection.collapsed) {
                            let line = majorSelection.beginPosition.line;
                            let offset = majorSelection.beginPosition.offset;
                            let currentLineLength = this._model.lineAt(line).length;
                            if (this._model.lineAt(line).text.charAt(currentLineLength - 1) === '\n')
                                currentLineLength--;
                            majorSelection.beginPosition = majorSelection.endPosition = {
                                line: majorSelection.beginPosition.line,
                                offset: offset < currentLineLength ? offset + 1 : offset,
                            };
                            majorSelection.repaint();
                        }
                        else
                            majorSelection.rightCollapse();
                        break;
                    case util_1.KeyCode.Tab:
                        if (majorSelection.collapsed) {
                            let textEdit = new model_1.TextEdit(model_1.TextEditType.InsertText, majorSelection.beginPosition, "    ");
                            let result = this._model.applyTextEdit(textEdit);
                            this.render(this.calculateRenderLines(textEdit));
                            viewSelection_1.moveSelectionTo(majorSelection, result);
                            setTimeout(() => {
                                majorSelection.focus();
                            }, 5);
                        }
                        break;
                    case util_1.KeyCode.PageUp:
                        evt.preventDefault();
                        setTimeout(() => {
                            let scrollHeight = this._dom.scrollHeight, scrollTop = this._dom.scrollTop, windowHeight = window.outerHeight, tmp = scrollTop - windowHeight;
                            this.scrollTop = tmp >= 0 ? tmp : scrollTop;
                        }, 10);
                        break;
                    case util_1.KeyCode.PageDown:
                        {
                            evt.preventDefault();
                            setTimeout(() => {
                                let scrollHeight = this._dom.scrollHeight, scrollTop = this._dom.scrollTop, windowHeight = window.outerHeight, tmp = scrollTop + windowHeight;
                                this.scrollTop = tmp <= scrollHeight ? tmp : scrollTop;
                            }, 10);
                            break;
                        }
                    case util_1.KeyCode.Home:
                        majorSelection.endPosition = majorSelection.beginPosition = {
                            line: majorSelection.beginPosition.line,
                            offset: 0,
                        };
                        majorSelection.repaint();
                        break;
                    case util_1.KeyCode.End:
                        {
                            let lineModel = this._model.lineAt(majorSelection.endPosition.line);
                            if (lineModel.text.length > 0) {
                                let _offset;
                                if (lineModel.text.charAt(lineModel.length - 1) === '\n')
                                    _offset = this._model.lineAt(majorSelection.endPosition.line).length - 1;
                                else
                                    _offset = this._model.lineAt(majorSelection.endPosition.line).length;
                                majorSelection.endPosition = majorSelection.beginPosition = {
                                    line: majorSelection.endPosition.line,
                                    offset: _offset
                                };
                                majorSelection.repaint();
                            }
                        }
                        break;
                    case util_1.KeyCode.BackSpace:
                        if (majorSelection.collapsed) {
                            if (majorSelection.beginPosition.offset >= 1) {
                                let textEdit = new model_1.TextEdit(model_1.TextEditType.DeleteText, {
                                    begin: {
                                        line: majorSelection.beginPosition.line,
                                        offset: majorSelection.beginPosition.offset - 1
                                    },
                                    end: majorSelection.endPosition,
                                });
                                let result = this._model.applyRevocableTextEdit(textEdit);
                                this.render(this.calculateRenderLines(textEdit));
                                this._history_handler.pushUndo(result.reverse);
                                viewSelection_1.moveSelectionTo(majorSelection, result.pos);
                            }
                            else {
                                let pos = majorSelection.beginPosition;
                                if (pos.line > 1) {
                                    let previousLineLength = this._model.lineAt(pos.line - 1).length;
                                    let textEdit = new model_1.TextEdit(model_1.TextEditType.DeleteText, {
                                        begin: {
                                            line: pos.line - 1,
                                            offset: previousLineLength - 1,
                                        },
                                        end: pos
                                    });
                                    let result = this._model.applyRevocableTextEdit(textEdit);
                                    let renderOption = this.calculateRenderLines(textEdit);
                                    this.render(renderOption);
                                    this._history_handler.pushUndo(result.reverse);
                                    viewSelection_1.moveSelectionTo(majorSelection, result.pos);
                                }
                            }
                        }
                        else {
                            let textEdit = new model_1.TextEdit(model_1.TextEditType.DeleteText, {
                                begin: majorSelection.beginPosition,
                                end: majorSelection.endPosition
                            });
                            let result = this._model.applyRevocableTextEdit(textEdit);
                            this.render(this.calculateRenderLines(textEdit));
                            this._history_handler.pushUndo(result.reverse);
                            viewSelection_1.moveSelectionTo(majorSelection, result.pos);
                        }
                        break;
                    default:
                        let insertText = majorSelection.inputerContent;
                        if (insertText.length > 0) {
                            if (majorSelection.collapsed) {
                                let textEdit = new model_1.TextEdit(model_1.TextEditType.InsertText, majorSelection.beginPosition, majorSelection.inputerContent);
                                let result = this._model.applyRevocableTextEdit(textEdit);
                                let beginPos = this._selection_manger.selectionAt(0).beginPosition;
                                this._history_handler.pushUndo(result.reverse);
                                this.render(this.calculateRenderLines(textEdit));
                                majorSelection.clearInputerContent();
                                viewSelection_1.moveSelectionTo(majorSelection, result.pos);
                            }
                            else {
                                let textEdit = new model_1.TextEdit(model_1.TextEditType.ReplaceText, {
                                    begin: majorSelection.beginPosition,
                                    end: majorSelection.endPosition,
                                }, majorSelection.inputerContent);
                                majorSelection.clearInputerContent();
                                let result = this._model.applyRevocableTextEdit(textEdit);
                                this._history_handler.pushUndo(result.reverse);
                                this.render(this.calculateRenderLines(textEdit));
                                viewSelection_1.moveSelectionTo(majorSelection, result.pos);
                            }
                        }
                }
            }
        }, 10);
    }
    undo() {
        let textEdit = this._history_handler.popUndo();
        let majorSelection = this._selection_manger.selectionAt(0);
        if (textEdit) {
            let result = this._model.applyRevocableTextEdit(textEdit);
            this.render(this.calculateRenderLines(textEdit));
            this._history_handler.pushRedo(result.reverse);
            setTimeout(() => {
                viewSelection_1.moveSelectionTo(majorSelection, result.pos);
            }, 50);
            return true;
        }
        else {
            return false;
        }
    }
    selectAll() {
        if (this._selection_manger.length > 0) {
            let majorSelection = this._selection_manger.selectionAt(0);
            majorSelection.beginPosition = {
                line: 1,
                offset: 0,
            };
            majorSelection.endPosition = {
                line: this._model.linesCount,
                offset: this._model.lineAt(this._model.linesCount).length,
            };
            majorSelection.repaint();
            return true;
        }
        return false;
    }
    redo() {
        let textEdit = this._history_handler.popRedo();
        let majorSelection = this._selection_manger.selectionAt(0);
        if (textEdit) {
            let result = this._model.applyRevocableTextEdit(textEdit);
            this.render(this.calculateRenderLines(textEdit));
            this._history_handler.pushUndo(result.reverse);
            setTimeout(() => {
                viewSelection_1.moveSelectionTo(majorSelection, result.pos);
            }, 50);
            return true;
        }
        return false;
    }
    render(option) {
        if (option.removeLines) {
            let prefix = this._lines.slice(0, option.removeLines.begin), middleArr = this._lines.slice(option.removeLines.begin, option.removeLines.end), postfix = this._lines.slice(option.removeLines.end);
            middleArr.forEach((value) => {
                value.dispose();
                this._container.removeChild(value.element());
            });
            this._lines = prefix.concat(postfix);
        }
        if (option.appendLines) {
            if (option.appendLines.after === this._lines.length - 1) {
                for (let i = 0; i < option.appendLines.count; i++) {
                    let newLV = new viewLine_1.LineView(option.appendLines.after + i + 1);
                    option.renderImdLines.push(option.appendLines.after + i + 1);
                    this._lines.push(newLV);
                    newLV.appendTo(this._container);
                }
            }
            else {
                let nextLineElem = this._lines[option.appendLines.after + 1].element();
                let pushArr = [];
                for (let i = 0; i < option.appendLines.count; i++) {
                    let newLV = new viewLine_1.LineView(option.appendLines.after + i + 1);
                    pushArr.push(newLV);
                    this._container.insertBefore(newLV.element(), nextLineElem);
                }
                let prefix = this._lines.slice(0, option.appendLines.after + 1), postfix = this._lines.slice(option.appendLines.after + 1);
                this._lines = prefix.concat(pushArr).concat(postfix);
            }
        }
        if (option.lineNumberFrom) {
            let linesCount = this._model.linesCount;
            for (let i = option.lineNumberFrom; i <= linesCount; i++) {
                this._lines[i].renderLineNumber(i, this._showLineNumber);
            }
        }
        option.renderImdLines.forEach((num) => {
            this.renderLineImd(num);
        });
        if (option.enqueueLine)
            this.enqueueRender(option.enqueueLine);
        setTimeout(() => {
            this.checkScrollHeightChanged();
        }, 10);
    }
    checkScrollHeightChanged() {
        let currentHeight = this._dom.scrollHeight;
        if (currentHeight !== this._scroll_height) {
            let oldHeight = currentHeight;
            this._scroll_height = currentHeight;
            let evt = new events_1.ScrollHeightChangedEvent(currentHeight, oldHeight);
            this._dom.dispatchEvent(evt);
        }
    }
    calculateRenderLines(textEdit) {
        let option = {
            renderImdLines: [],
            enqueueLine: null,
        };
        let appendLineCount, beginNum, endNum;
        switch (textEdit.type) {
            case model_1.TextEditType.InsertText:
                appendLineCount = textEdit.lines.length - 1;
                option.renderImdLines.push(textEdit.position.line);
                for (let i = 0; i < appendLineCount; i++) {
                    option.renderImdLines.push(textEdit.position.line + i + 1);
                }
                if (appendLineCount > 0)
                    option.lineNumberFrom = textEdit.position.line + 1;
                option.enqueueLine = textEdit.position.line + textEdit.lines.length;
                option.appendLines = {
                    after: textEdit.position.line,
                    count: appendLineCount,
                };
                break;
            case model_1.TextEditType.DeleteText:
                if (textEdit.range.begin.line === textEdit.range.end.line) {
                    option.renderImdLines.push(textEdit.range.begin.line);
                    if (textEdit.range.end.line <= this._model.linesCount)
                        option.enqueueLine = textEdit.range.end.line + 1;
                }
                else {
                    beginNum = textEdit.range.begin.line + 1,
                        endNum = textEdit.range.end.line + 1;
                    option.renderImdLines.push(textEdit.range.begin.line);
                    option.enqueueLine = endNum;
                    option.lineNumberFrom = textEdit.range.begin.line + 1;
                    option.removeLines = {
                        begin: beginNum,
                        end: endNum,
                    };
                }
                break;
            case model_1.TextEditType.ReplaceText:
                beginNum = textEdit.range.begin.line + 1,
                    endNum = textEdit.range.end.line + 1;
                if (beginNum !== endNum) {
                    option.removeLines = {
                        begin: beginNum,
                        end: endNum,
                    };
                }
                appendLineCount = textEdit.lines.length - 1;
                if (appendLineCount > 0) {
                    option.appendLines = {
                        after: textEdit.range.begin.line,
                        count: appendLineCount,
                    };
                }
                if (appendLineCount === 0) {
                    option.renderImdLines.push(textEdit.range.begin.line);
                    option.enqueueLine = textEdit.range.begin.line + 1;
                }
                else {
                    for (let i = 0; i < appendLineCount; i++) {
                        option.renderImdLines.push(textEdit.range.begin.line + i + 1);
                    }
                    if (textEdit.range.begin.line + appendLineCount < this._model.linesCount)
                        option.enqueueLine = textEdit.range.begin.line + appendLineCount + 1;
                }
                break;
        }
        return option;
    }
    handleSelectionCompositionStart(evt) {
        this._compositing = true;
        if (this._selection_manger.length > 0) {
            this._compositing_position = model_1.PositionUtil.clonePosition(this._selection_manger.selectionAt(0).beginPosition);
        }
    }
    handleSelectionCompositionUpdate(evt) {
        if (this._selection_manger.length > 0) {
            let majorSelection = this._selection_manger.selectionAt(0);
            let compositingText = evt.data;
            if (!majorSelection.collapsed)
                this._compositing_position = model_1.PositionUtil.clonePosition(majorSelection.beginPosition);
            let textEdit;
            if (model_1.PositionUtil.equalPostion(this._compositing_position, majorSelection.endPosition)) {
                textEdit = new model_1.TextEdit(model_1.TextEditType.InsertText, this._compositing_position, compositingText);
            }
            else {
                textEdit = new model_1.TextEdit(model_1.TextEditType.ReplaceText, {
                    begin: model_1.PositionUtil.clonePosition(this._compositing_position),
                    end: model_1.PositionUtil.clonePosition(majorSelection.endPosition),
                }, compositingText);
            }
            let result = this._model.applyTextEdit(textEdit);
            this.render(this.calculateRenderLines(textEdit));
            viewSelection_1.moveSelectionTo(majorSelection, result);
            majorSelection.repaint();
        }
    }
    handleSelectionCompositionEnd(evt) {
        let undoTextEdit = new model_1.TextEdit(model_1.TextEditType.DeleteText, {
            begin: model_1.PositionUtil.clonePosition(this._compositing_position),
            end: {
                line: this._compositing_position.line,
                offset: this._compositing_position.offset + evt.data.length,
            }
        });
        this._history_handler.pushUndo(undoTextEdit);
        setTimeout(() => {
            this._compositing = false;
            this._compositing_position = null;
            if (this._selection_manger.length > 0) {
                let majorSelection = this._selection_manger.selectionAt(0);
                majorSelection.clearInputerContent();
            }
        }, 20);
    }
    handleDocMouseDown(evt) {
        this._mouse_pressed = true;
        let begin_pos;
        try {
            begin_pos = this.getPositionFromCoordinate({
                x: evt.clientX,
                y: evt.clientY,
            });
        }
        catch (e) {
            if (e instanceof CoordinateNotInDocumentError) {
                return;
            }
            else {
                throw e;
            }
        }
        let absPosGetter = (pos) => {
            let clientCo = this.getCoordinate(pos);
            let rect = this._dom.getBoundingClientRect();
            clientCo.x -= rect.left;
            clientCo.y += this._dom.scrollTop;
            return clientCo;
        };
        if (evt.which === 1) {
            if (!this._ctrl_pressed || !this._allow_multiselections) {
                this._selection_manger.clearAll();
            }
            this._selection_manger.beginSelect(begin_pos);
        }
    }
    handleWindowMouseMove(evt) {
        if (this._mouse_pressed) {
            evt.preventDefault();
            try {
                let pos = this.getPositionFromCoordinate({
                    x: evt.clientX,
                    y: evt.clientY,
                });
                this._selection_manger.moveCursorTo(pos);
            }
            catch (e) {
            }
        }
    }
    handleDocMouseUp(evt) {
        this._selection_manger.focus();
    }
    handleWindowMouseUp(evt) {
        this._mouse_pressed = false;
        if (this._selection_manger.focusedSelection)
            this._selection_manger.endSelecting();
    }
    handleWindowKeydown(evt) {
        if (evt.keyCode === util_1.KeyCode.Ctrl)
            this._ctrl_pressed = true;
    }
    handleWindowKeyup(evt) {
        if (evt.keyCode === util_1.KeyCode.Ctrl)
            this._ctrl_pressed = false;
    }
    getPositionFromCoordinate(co) {
        let _range = document.caretRangeFromPoint(co.x, co.y);
        let line_number, absolute_offset, linesCount = this.linesCount;
        for (let i = 1; i <= linesCount; i++) {
            let lineView = this.lines[i];
            let rect = lineView.element().getBoundingClientRect();
            if (co.y >= rect.top && co.y <= rect.top + rect.height) {
                line_number = i;
                break;
            }
        }
        if (line_number === undefined)
            throw new CoordinateNotInDocumentError(co);
        let lineView = this.lines[line_number];
        let lineElm = lineView.element();
        absolute_offset = 0;
        for (let i = 0; i < lineView.words.length; i++) {
            if (lineView.words[i].element() === _range.startContainer.parentElement) {
                absolute_offset += _range.startOffset;
                break;
            }
            absolute_offset += lineView.words[i].length;
        }
        return {
            line: line_number,
            offset: absolute_offset,
        };
    }
    getCoordinate(pos) {
        if (pos.line <= 0 || pos.line > this.linesCount)
            throw new errors_1.NotInRangeError(pos.line, this.linesCount, 1);
        let domRect = this._dom.getBoundingClientRect();
        let co = this._lines[pos.line].getCoordinate(pos.offset, false);
        co.y -= domRect.top;
        return co;
    }
    renderLineImd(lineNum) {
        if (lineNum <= 0 || lineNum > this.linesCount)
            throw new errors_1.NotInRangeError(lineNum, this.linesCount, 1);
        let content = this._model.lineAt(lineNum).text;
        if (content.length > 0) {
            content = content.charAt(content.length - 1) == "\n" ? content.slice(0, content.length - 1) : content;
        }
        let previousEntry = this._entries[lineNum - 1];
        if (previousEntry && previousEntry.tokenizeState) {
            let copyState = this._tokenizer.copyState(previousEntry.tokenizeState);
            if (this._entries[lineNum] === undefined) {
                this._entries[lineNum] = {
                    renderState: RenderState.Null,
                };
            }
            this._entries[lineNum].tokenizeState = copyState;
            let tokens;
            if (content == "") {
                tokens = [{
                        type: util_1.MarkdownTokenType.Text,
                        text: content,
                    }];
            }
            else {
                let lineStream = new model_1.LineStream(content);
                tokens = this.tokenizeLine(lineStream, copyState);
            }
            this._entries[lineNum].renderState = RenderState.Colored;
            this._lines[lineNum].renderTokens(tokens);
        }
        else
            throw new Error("Previous doesn't exisit. Line:" + lineNum);
    }
    tokenizeLine(stream, state) {
        let tokens = [];
        while (!stream.eol()) {
            stream.setCurrentTokenIndex();
            let currentType = this._tokenizer.tokenize(stream, state);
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
    enqueueRender(lineNum) {
        this._waiting_times++;
        this._render_queue.enqueue(lineNum);
        setTimeout(() => {
            this._waiting_times--;
            if (this._waiting_times === 0) {
                let top = this._render_queue.dequeue();
                let linesCount = this._model.linesCount;
                for (let i = top; i <= linesCount; i++) {
                    this.renderLineImd(i);
                }
                this.initRenderQueue();
            }
        }, DocumentView.LazyRenderTime);
    }
    deleteLines(begin, end) {
        if (begin <= 0)
            throw new errors_1.NotInRangeError(begin, undefined, 1);
        end = end ? end : begin + 1;
        let _lines_prefix = this._lines.slice(0, begin), _lines_middle = this._lines.slice(begin, end), _lines_postfix = this._lines.slice(end);
        this._lines = _lines_prefix.concat(_lines_postfix);
        _lines_middle.forEach((e) => {
            e.dispose();
            e.remove();
        });
    }
    dispose() {
        this._lines.forEach((e) => {
            if (e)
                e.dispose();
        });
        this._selection_manger.dispose();
        window.removeEventListener("mousemove", this._window_mousemove_handler, true);
        window.removeEventListener("mouseup", this._window_mouseup_handler, true);
        window.removeEventListener("keydown", this._window_keydown_handler, true);
        window.removeEventListener("keyup", this._window_keyup_handler, true);
    }
    get showLineNumber() {
        return this._showLineNumber;
    }
    get historyHandler() {
        return this._history_handler;
    }
    get selectionManager() {
        return this._selection_manger;
    }
    get scrollTop() {
        return this._dom.scrollTop;
    }
    set scrollTop(h) {
        this._dom.scrollTop = h;
    }
    get lines() {
        return this._lines;
    }
    get linesCount() {
        return this._lines.length - 1;
    }
    get model() {
        return this._model;
    }
    set model(_model) {
        this._model = _model;
    }
    set height(h) {
        super.height = h;
        this._nullArea.height = h / 2;
        this._selection_manger.repainAll();
    }
    get height() {
        return super.height;
    }
    set width(w) {
        super.width = w;
        this._selection_manger.documentWidth = w;
    }
    get width() {
        return super.width;
    }
}
DocumentView.LazyRenderTime = 420;
DocumentView.CursorBlinkingInternal = 500;
exports.DocumentView = DocumentView;
class CoordinateNotInDocumentError extends Error {
    constructor(co) {
        super("CoordinateNotInDocumentError");
        this._coordinate = co;
        this.message = "<CoordinateNotInDocumentError" +
            "x=" + this._coordinate.x +
            " y=" + this._coordinate.y + " >";
    }
    get coordinate() {
        return this._coordinate;
    }
}
exports.CoordinateNotInDocumentError = CoordinateNotInDocumentError;
//# sourceMappingURL=viewDocument.js.map