"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const controller_1 = require("../controller");
const DEFAULT_OPTION = {
    lineHeight: 18
};
function Display() {
    let mde = new controller_1.MDE();
    mde.appendTo(document.body);
}
exports.Display = Display;
//# sourceMappingURL=display.js.map