"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const util_1 = require("../util");
const viewEditor_1 = require("./viewEditor");
const viewSplitter_1 = require("./viewSplitter");
const viewPreview_1 = require("./viewPreview");
const viewConfig_1 = require("./viewConfig");
const os = require("os");
class WindowView extends util_1.DomWrapper.AppendableDomWrapper {
    constructor(themeFilename) {
        super("div", "mde-window");
        this._buffer_state = null;
        this._narrowMode = false;
        this._layoutMode = "split";
        this._mouseMoveHandler = null;
        this._theme_filename = themeFilename ? themeFilename : "white-theme.css";
        this.loadThemeCss();
        this.requestWindowSize();
        let updateLayoutThunk = () => {
            let size = this.requestWindowSize();
            this.width = size.x;
            this.height = size.y;
        };
        this._resize_handler = (e) => {
            setTimeout(updateLayoutThunk, 10);
        };
        window.addEventListener("resize", this._resize_handler);
        this._config = new viewConfig_1.ConfigView();
        this._config.appendTo(this._dom);
        this._config.onToggle((evt) => {
            if (evt.showed == false) {
                let manager = this._editor.documentView.selectionManager;
                manager.focus();
            }
        });
        this._editor = new viewEditor_1.EditorView();
        this._editor.appendTo(this._dom);
        this._editor.on("tooglePreview", (e) => {
            this.tooglePreview();
        });
        this._editor.documentView.on("scroll", (e) => {
            let docElem = this._editor.documentView.element(), renderDocElem = this._preview.documentView.element();
            let percentage = docElem.scrollTop / (docElem.scrollHeight - docElem.clientHeight);
            renderDocElem.scrollTop = Math.floor(percentage * (renderDocElem.scrollHeight - renderDocElem.clientHeight));
        });
        this._splitter = new viewSplitter_1.SplitterView();
        this._splitter.appendTo(this._dom);
        this._preview = new viewPreview_1.PreviewView();
        this._preview.appendTo(this._dom);
        this._preview_opened = true;
        this._preview.on("toogleEditor", (e) => {
            this.toogleEditor();
        });
        updateLayoutThunk.call(this);
        this._splitter.marginLeft = this._editor.width;
        this._splitter.element().style.opacity = "0.5";
        this._splitter.on("mousedown", (e) => this.handleSplitterMouseDown(e));
        window.addEventListener("mouseup", (e) => this.handleWindowMouseUp(e), true);
        setTimeout(() => {
            let tmp = this._dom.clientWidth / 2;
            this._editor.width = tmp;
            this._splitter.marginLeft = tmp;
            this._preview.marginLeft = tmp;
            this._preview.width = tmp;
            const initialMode = this.loadLayoutModeFromStorage();
            this.setLayoutMode(initialMode);
        }, 10);
        switch (os.platform()) {
            case "win32":
                this.loadWindowsCss();
                break;
            case "darwin":
                this.loadMacCss();
                break;
            case "linux":
                this.loadLinuxCss();
                break;
        }
    }
    loadWindowsCss() {
        if (this._platformCssElement) {
            document.head.removeChild(this._platformCssElement);
            this._platformCssElement = null;
        }
        this._platformCssElement = document.createElement("link");
        this._platformCssElement.setAttribute("rel", "stylesheet");
        this._platformCssElement.setAttribute("href", "./styles/css/" + "platform-win.css");
        document.head.appendChild(this._platformCssElement);
    }
    loadLinuxCss() {
        if (this._platformCssElement) {
            document.head.removeChild(this._platformCssElement);
            this._platformCssElement = null;
        }
        this._platformCssElement = document.createElement("link");
        this._platformCssElement.setAttribute("rel", "stylesheet");
        this._platformCssElement.setAttribute("href", "./styles/css/" + "platform-linux.css");
        document.head.appendChild(this._platformCssElement);
    }
    loadMacCss() {
        if (this._platformCssElement) {
            document.head.removeChild(this._platformCssElement);
            this._platformCssElement = null;
        }
        this._platformCssElement = document.createElement("link");
        this._platformCssElement.setAttribute("rel", "stylesheet");
        this._platformCssElement.setAttribute("href", "./styles/css/" + "platform-mac.css");
        document.head.appendChild(this._platformCssElement);
    }
    openPreview() {
        if (this._preview_opened) {
            this._preview.element().style.display = "block";
            return;
        }
        this._preview.element().style.display = "block";
        if (this._buffer_state)
            this._preview.bind(this._buffer_state.model);
        this._preview_opened = true;
    }
    closePreview() {
        if (!this._preview_opened) {
            this._preview.element().style.display = "none";
            return;
        }
        this._preview.element().style.display = "none";
        this._preview.unbind();
        this._preview_opened = false;
    }
    loadLayoutModeFromStorage() {
        try {
            if (window.localStorage) {
                const v = window.localStorage.getItem(WindowView.LayoutModeStorageKey);
                if (v === "split" || v === "editorOnly" || v === "previewOnly") {
                    return v;
                }
            }
        }
        catch (e) {
            console.log(e);
        }
        return "split";
    }
    saveLayoutModeToStorage() {
        try {
            if (window.localStorage) {
                window.localStorage.setItem(WindowView.LayoutModeStorageKey, this._layoutMode);
            }
        }
        catch (e) {
            console.log(e);
        }
    }
    loadThemeCss() {
        if (this._cssElement) {
            document.head.removeChild(this._cssElement);
            this._cssElement = null;
        }
        this._cssElement = document.createElement("link");
        this._cssElement.setAttribute("rel", "stylesheet");
        this._cssElement.setAttribute("href", "./styles/css/" + this._theme_filename);
        document.head.appendChild(this._cssElement);
    }
    bind(buffer) {
        this._buffer_state = buffer;
        this._editor.bind(this._buffer_state.model);
        if (this._preview)
            this._preview.bind(this._buffer_state.model);
        this._buffer_state.on("bufferStateChanged", (evt) => {
            if (evt.bufferStateChanged)
                this.setUnsavedState();
            else
                this.setSavedState();
        });
        this._buffer_state.on("bufferAbsPathChanged", (evt) => {
            this.setTitle(this._buffer_state.filename);
        });
        setTimeout(() => {
            this.setTitle(this._buffer_state.filename);
        }, 100);
    }
    tooglePreview() {
        if (this._narrowMode) {
            if (this._editor.isDisplay) {
                this.setLayoutMode("previewOnly");
            }
            else {
                this.setLayoutMode("editorOnly");
            }
        }
        else {
            if (this._preview_opened) {
                this.setLayoutMode("editorOnly");
            }
            else {
                this.setLayoutMode("split");
            }
        }
    }
    toogleEditor() {
        if (!this._editor.isDisplay) {
            this._narrowMode = false; // Сбросить узкий режим
            this.setLayoutMode("split");
        }
        else {
            this.setLayoutMode("previewOnly");
        }
    }
    setLayoutMode(mode) {
        if (this._layoutMode === mode) {
            return;
        }
        this._layoutMode = mode;
        switch (mode) {
            case "editorOnly":
                this.closePreview();
                this._editor.isDisplay = true;
                this._splitter.isDisplay = false;
                break;
            case "previewOnly":
                this.openPreview();
                this._editor.isDisplay = false;
                this._splitter.isDisplay = false;
                break;
            case "split":
            default:
                this.openPreview();
                this._editor.isDisplay = true;
                this._splitter.isDisplay = true;
                break;
        }
        this.saveLayoutModeToStorage();
        const currentWidth = this._width || this.requestWindowSize().x;
        this.forceSetWidth(currentWidth);
    }
    setUnsavedState() {
        setTimeout(() => {
            this.setTitle(`*${this._buffer_state.filename}`);
        }, 100);
    }
    setSavedState() {
        setTimeout(() => {
            this.setTitle(this._buffer_state.filename);
        }, 100);
    }
    setTitle(content) {
        this.title = `${content} - MDE`;
    }
    unbind() {
        this._editor.unbind();
        if (this._preview)
            this._preview.unbind();
        this._buffer_state = null;
        setTimeout(() => {
            this.title = "MDE";
        }, 10);
    }
    handleSplitterMouseDown(evt) {
        evt.preventDefault();
        this._mouseMoveHandler = this.handleWindowMouseMove.bind(this);
        window.addEventListener("mousemove", this._mouseMoveHandler, true);
    }
    handleWindowMouseUp(evt) {
        if (this._mouseMoveHandler !== null) {
            window.removeEventListener("mousemove", this._mouseMoveHandler, true);
        }
    }
    handleWindowMouseMove(evt) {
        let size = this.requestWindowSize();
        let minWidth = Math.floor(size.x * (2 / 5)), maxWidth = Math.floor(size.x * (4 / 5));
        let offsetX = evt.clientX;
        if (offsetX >= minWidth && offsetX <= maxWidth) {
            this._editor.width = offsetX;
            this._splitter.marginLeft = offsetX;
            this._preview.width = this._width - offsetX;
            this._preview.marginLeft = offsetX;
        }
    }
    get configView() {
        return this._config;
    }
    get themeFilename() {
        return this._theme_filename;
    }
    set themeFilename(filename) {
        this._theme_filename = filename;
        this.loadThemeCss();
    }
    get title() {
        return document.title;
    }
    set title(title) {
        document.title = title;
    }
    get width() {
        return this._width;
    }
    set width(w) {
        if (w !== this._width) {
            this.forceSetWidth(w);
        }
    }
    get height() {
        return this._height;
    }
    set height(h) {
        if (this._height !== h) {
            this.forceSetHeight(h);
        }
    }
    forceSetWidth(w) {
        if (this._layoutMode === "previewOnly") {
            this._width = w;
            this._narrowMode = false;
            this._splitter.isDisplay = false;
            this._editor.isDisplay = false;
            this._preview.width = w;
            this._preview.marginLeft = 0;
            return;
        }
        if (this._layoutMode === "split") {
            let srcWidth = this._width, srcEditorWidth = this._editor.width;
            if (!this._narrowMode && this._preview_opened) {
                this._splitScale = srcEditorWidth / srcWidth;
                this._splitScale = this._splitScale < 0.1 || this._splitScale >= 1 || isNaN(this._splitScale) ?
                    0.5 : this._splitScale;
            }
            if (w <= WindowView.ResponsiveWidth) {
                this._narrowMode = true;
                this._splitter.isDisplay = false;
                if (this._layoutMode === "editorOnly") {
                    this._editor.isDisplay = true;
                    this._preview.element().style.display = "none";
                }
                else {
                    this._editor.isDisplay = false;
                    this._preview.element().style.display = "block";
                    this._preview.width = w;
                    this._preview.marginLeft = 0;
                }
            }
            else {
                this._narrowMode = false;
                this._splitter.isDisplay = true;
                this._editor.isDisplay = true;
                this._width = w;
                let leftMargin = Math.floor(w * this._splitScale);
                this._editor.width = leftMargin;
                this._splitter.marginLeft = leftMargin;
                this._preview.marginLeft = leftMargin;
                this._preview.width = w - leftMargin;
            }
        }
        else {
            this._width = w;
            this._editor.width = w;
        }
    }
    forceSetHeight(h) {
        this._height = h;
        try {
            this._editor.height = h;
        }
        catch (e) {
            console.log(e);
        }
        this._splitter.height = h;
        if (this._preview)
            this._preview.height = h;
    }
    requestWindowSize() {
        return {
            x: window.innerWidth,
            y: window.innerHeight,
        };
    }
    get editorView() {
        return this._editor;
    }
    get previewView() {
        return this._preview;
    }
    get splitterView() {
        return this._splitter;
    }
    get narrowMode() {
        return this._narrowMode;
    }
    dispose() {
        this._editor.dispose();
        this._splitter.dispose();
        this._preview.dispose();
        this._config.dispose();
        this._editor = null;
        this._splitter = null;
        this._preview = null;
        this._config = null;
        window.removeEventListener("resize", this._resize_handler);
        if (this._mouseMoveHandler !== null) {
            window.removeEventListener("mousemove", this._mouseMoveHandler, true);
        }
    }
}
WindowView.leftPadWidth = 220;
WindowView.ResponsiveWidth = 485;
WindowView.LayoutModeStorageKey = "mde.layoutMode";
exports.WindowView = WindowView;
//# sourceMappingURL=viewWindow.js.map