"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const typescript_domhelper_1 = require("typescript-domhelper");
class ButtonView extends util_1.DomWrapper.AppendableDomWrapper {
    constructor(width, height) {
        super("div", "mde-button");
        this._width = -1;
        this._hover = false;
        this._dom.style.display = "inline-block";
        this._dom.style.cursor = "pointer";
        this._dom.style.overflow = "hidden";
        this._container = typescript_domhelper_1.Dom.Div("mde-button-container");
        this._dom.appendChild(this._container);
        this._container.style.display = "flex";
        this._container.style.justifyContent = "center";
        this._container.style.alignItems = "center";
        this._container.setAttribute("title", "tooltip");
        this.width = width;
        this.height = height;
    }
    setText(content) {
        let span = typescript_domhelper_1.Dom.Span("mde-button-content");
        span.innerHTML = content;
        this.setContent(span);
    }
    setContent(elem) {
        if (this._container.children.length > 0) {
            this._container.firstElementChild.remove();
        }
        this._container.appendChild(elem);
    }
    setContentFromOption(option) {
        if (option.spanClass) {
            let span = typescript_domhelper_1.Dom.Span(option.spanClass);
            this.setContent(span);
            if (option.text) {
                this.setTooltip(option.text);
            }
        }
        else if (option.icon) {
            this.setIcon(option.icon);
            if (option.text) {
                this.setTooltip(option.text);
            }
        }
        else if (option.text) {
            this.setText(option.text);
        }
        else {
            this.setText(option.name);
        }
    }
    setIcon(content) {
        if (this._container.children.length > 0) {
            this._container.firstElementChild.remove();
        }
        let i = typescript_domhelper_1.elem("i", content);
        this._container.appendChild(i);
    }
    setTooltip(content) {
        this._container.setAttribute("title", content);
    }
    get spanContent() {
        if (this._container.children.length > 0) {
            return this._container.firstElementChild;
        }
        throw new Error("There no span content.");
    }
    get background() {
        return this._dom.style.background;
    }
    set background(content) {
        this._dom.style.background = content;
    }
    get height() {
        return this._height;
    }
    set height(h) {
        if (h !== this._height) {
            this._height = h;
            if (h < 0)
                this._container.style.height = "";
            else
                this._container.style.height = h + "px";
        }
    }
    get active() {
        return this._isActive;
    }
    set active(v) {
        if (v !== this._isActive) {
            this._isActive = v;
            if (v) {
                this._dom.classList.add("active");
            }
            else {
                this._dom.classList.remove("active");
            }
        }
    }
    get width() {
        return this._width;
    }
    set width(w) {
        if (w !== this._width) {
            this._width = w;
            if (w < 0)
                this._container.style.width = "";
            else
                this._container.style.width = w + "px";
        }
    }
    dispose() {
    }
}
exports.ButtonView = ButtonView;
//# sourceMappingURL=viewButton.js.map