"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const fs = require("fs");
const versionRegex = /"version"\s*:\s*"(\d+.\d+.\d+)"/g;
const versionReplaceRegex = /("version"\s*:\s*")\d+.\d+.\d+"/g;
const numberRegex = /(\d+).(\d+).(\d+)/;
var VersionControl;
(function (VersionControl) {
    class VersionNotMatchError extends Error {
        constructor(globalVersion, currentVersion) {
            super(`VersionNotMatchError: {globalVersion: ${globalVersion}, currentVersion: ${currentVersion}}`);
        }
    }
    VersionControl.VersionNotMatchError = VersionNotMatchError;
    function parseVersionString(content) {
        let result = [];
        let regexResult = numberRegex.exec(content);
        if (regexResult === null)
            throw new Error(`Not valid version string: ${content}`);
        result.push(parseInt(regexResult[1]));
        result.push(parseInt(regexResult[2]));
        result.push(parseInt(regexResult[3]));
        return result;
    }
    VersionControl.parseVersionString = parseVersionString;
    function filterFiles(files) {
        let fileNeedToPatch = [];
        let regexResult;
        let globalVersion;
        files.forEach((filename) => {
            let content = fs.readFileSync(filename, "utf8");
            regexResult = versionRegex.exec(content);
            if (regexResult === null)
                return;
            do {
                let version = regexResult[1];
                if (globalVersion === undefined) {
                    globalVersion = version;
                }
                else if (version != globalVersion) {
                    throw new VersionNotMatchError(globalVersion, version);
                }
            } while ((regexResult = versionRegex.exec(content)) !== null);
            fileNeedToPatch.push(filename);
        });
        return {
            files: fileNeedToPatch,
            currentVersion: globalVersion,
        };
    }
    VersionControl.filterFiles = filterFiles;
    function updateVersionTo(files, version) {
        files.forEach((filename) => {
            let content = fs.readFileSync(filename, "utf8");
            content = content.replace(versionReplaceRegex, "$1" + version + '"');
            fs.writeFileSync(filename, content, {
                encoding: "utf8"
            });
        });
    }
    VersionControl.updateVersionTo = updateVersionTo;
    function versionIncrease(files, index) {
        let filterResult = filterFiles(files);
        let oldVer = parseVersionString(filterResult.currentVersion);
        oldVer[index]++;
        let newVerStr = oldVer.join(".");
        filterResult.files.forEach((filename) => {
            let content = fs.readFileSync(filename, "utf8");
            content = content.replace(versionReplaceRegex, "$1" + newVerStr + '"');
            fs.writeFileSync(filename, content, {
                encoding: "utf8"
            });
        });
    }
    VersionControl.versionIncrease = versionIncrease;
})(VersionControl = exports.VersionControl || (exports.VersionControl = {}));
//# sourceMappingURL=code.js.map