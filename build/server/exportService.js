"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const Electron = require("electron");
const electron_1 = require("electron");
const path = require("path");
let exportHTMLString = "";
function initializeExportService() {
    Electron.ipcMain.on("export-html", (event, data) => {
        exportHTMLString = data;
        let win = new electron_1.BrowserWindow({
            width: 450,
            height: 450,
            minWidth: 300,
            minHeight: 400,
            icon: path.join(__dirname, "../../assets", "mde-logo-bg-sm.png"),
        });
        let htmlPath = "file://" + path.join(__dirname, "../../exportHTML.html");
        win.loadURL(htmlPath);
        win.on('closed', () => {
            win = null;
        });
    });
    Electron.ipcMain.on("get-export-html", (event, id) => {
        event.sender.send("get-export-html-reply", id, exportHTMLString);
    });
}
exports.initializeExportService = initializeExportService;
//# sourceMappingURL=exportService.js.map