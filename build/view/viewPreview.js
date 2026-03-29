"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const viewScrollbar_1 = require("./viewScrollbar");
const viewPreviewDocument_1 = require("./viewPreviewDocument");
class PreviewView extends util_1.DomWrapper.FixedElement {
    constructor() {
        super("div", "mde-preview");
        this._render_counter = 0;
        const toggleEditorButton = document.createElement("div");
        toggleEditorButton.className = "mde-preview-button mde-button";
        toggleEditorButton.title = util_1.i18n.getString("toolbar.tooglePreview");
        toggleEditorButton.style.position = "absolute";
        toggleEditorButton.style.top = "0";
        toggleEditorButton.style.right = "20px";
        toggleEditorButton.style.width = "36px";
        toggleEditorButton.style.height = "36px";
        const icon = document.createElement("i");
        icon.className = "fa fa-eye-slash";
        toggleEditorButton.appendChild(icon);
        toggleEditorButton.addEventListener("click", () => {
            let evt = new Event("toogleEditor");
            this.element().dispatchEvent(evt);
        });
        this._dom.appendChild(toggleEditorButton);
        this._dom.addEventListener("mousemove", (e) => {
            this._scrollbar.excite();
        });
        this._scrollbar = new viewScrollbar_1.ScrollBarView();
        this._scrollbar.right = 0;
        this._scrollbar.appendTo(this._dom);
        this._scrollbar.on("trainMove", (e) => {
            let scrollHeight = this._document.element().scrollHeight - this._document.element().clientHeight;
            this._document.element().scrollTop = scrollHeight * e.percentage;
        });
        this._document = new viewPreviewDocument_1.PreviewDocumentView();
        this._document.appendTo(this._dom);
        this._textEdit_handler = (evt) => {
            this._render_counter++;
            setTimeout(() => {
                this._render_counter--;
                if (this._render_counter === 0) {
                    this._document.renderImd();
                    setTimeout(() => {
                        this._scrollbar.trainHeightPercentage = this._document.element().clientHeight / this._document.element().scrollHeight;
                        this._scrollbar.trainPositionPercentage = 0;
                    }, 10);
                }
            }, 850);
        };
        function makeInRange(target, max, min) {
            if (target > max)
                return max;
            if (target < min)
                return min;
            return target;
        }
        this._document.on("scroll", (evt) => {
            setTimeout(() => {
                let elm = this._document.element();
                let rect = elm.getBoundingClientRect();
                this._scrollbar.trainPositionPercentage = makeInRange(elm.scrollTop / (elm.scrollHeight - rect.height), 1, 0);
            });
        });
    }
    bind(model) {
        this._model = model;
        this._model.on("textEdit", this._textEdit_handler);
        this._document.bind(model);
        setTimeout(() => {
            let elm = this._document.element();
            this._scrollbar.trainHeightPercentage = elm.clientHeight / elm.scrollHeight;
        }, 50);
    }
    unbind() {
        this._document.unbind();
        if (this._model) {
            this._model.removeListener("textEdit", this._textEdit_handler);
            this._model = null;
        }
    }
    get width() {
        return super.width;
    }
    set width(w) {
        super.width = w;
        this._document.width = w;
    }
    get height() {
        return super.height;
    }
    set height(h) {
        super.height = h;
        this._document.height = h;
        this._scrollbar.height = h;
    }
    get documentView() {
        return this._document;
    }
    get HTMLContent() {
        return this._document.HTMLContent;
    }
    dispose() {
        this._scrollbar.dispose();
        this._document.dispose();
    }
}
exports.PreviewView = PreviewView;
//# sourceMappingURL=viewPreview.js.map