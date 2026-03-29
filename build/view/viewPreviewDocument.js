"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const marked = require("marked");
const electron_1 = require("electron");
const typescript_domhelper_1 = require("typescript-domhelper");
class PreviewDocumentView extends util_1.DomWrapper.AbsoluteElement {
    constructor() {
        super("div", "mde-preview-document");
        this._dom.style.overflow = "scroll";
        this._dom.addEventListener("mouseup", (evt) => {
            this.handleDocMouseUp(evt);
        }, false);
    }
    bind(model) {
        this._model = model;
        this._container = typescript_domhelper_1.Dom.Div("mde-preview-document-container");
        this._dom.appendChild(this._container);
        this.renderImd();
        let elems = this._dom.getElementsByTagName("A");
        let arr = [...elems];
        arr.forEach((a) => {
            a.addEventListener("click", (evt) => {
                evt.preventDefault();
                let anchor = a;
                electron_1.shell.openExternal(anchor.href);
            });
        });
    }
    unbind() {
        this._model = null;
        if (this._container && this._container.parentNode === this._dom) {
            this._dom.removeChild(this._container);
        }
        this._container = null;
    }
    renderImd() {
        let content = this._model.reportAll();
        this._HTMLContent = marked(content);
        this._container.innerHTML = this._HTMLContent;
    }
    handleDocMouseUp(evt) {
        switch (evt.which) {
            case 3:
                this.handleContextMenu(evt);
                return;
        }
    }
    handleContextMenu(evt) {
        evt.preventDefault();
        let options = [
            {
                label: util_1.i18n.getString("contextmenu.copy"),
                accelerator: "Control+C",
                click: () => { this.copyToClipboard(); }
            },
        ];
        let menu = electron_1.remote.Menu.buildFromTemplate(options);
        menu.popup(electron_1.remote.getCurrentWindow());
    }
    get HTMLContent() {
        return this._HTMLContent;
    }
    copyToClipboard() {
        let sel = window.getSelection();
        electron_1.clipboard.writeText(sel.toString());
    }
    dispose() {
        if (this._model) {
            this.unbind();
        }
    }
}
exports.PreviewDocumentView = PreviewDocumentView;
//# sourceMappingURL=viewPreviewDocument.js.map