"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const code_1 = require("./util/code");
const path = require("path");
const readline = require("readline");
const projectPath = path.join(__dirname, "../");
const fileNeedToPatch = [
    "package.json",
    "src/controller/controller.ts"
];
let paths = fileNeedToPatch.map((relativePath) => {
    return path.join(projectPath, relativePath);
});
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});
let filterResult = code_1.VersionControl.filterFiles(paths);
let defaultRe = code_1.VersionControl.parseVersionString(filterResult.currentVersion);
defaultRe[2]++;
let defaultVer = defaultRe.join(".");
rl.question(`Version: (default: ${defaultVer})`, (answer) => {
    if (answer.length === 0) {
        code_1.VersionControl.updateVersionTo(filterResult.files, defaultVer);
    }
    else {
        let parseResult;
        try {
            parseResult = code_1.VersionControl.parseVersionString(answer);
        }
        catch (e) {
            console.error(e);
        }
        code_1.VersionControl.updateVersionTo(filterResult.files, parseResult.join("."));
    }
    console.log(filterResult.files);
    rl.close();
});
//# sourceMappingURL=versionPatch.js.map