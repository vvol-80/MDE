"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var Snippet;
(function (Snippet) {
    function createSnippet(prefix, body, desp) {
        return {
            prefix: prefix ? prefix : "",
            body: body,
            description: desp ? desp : "",
        };
    }
    Snippet.createSnippet = createSnippet;
    function isSnippet(obj) {
        return obj && obj.body && Array.isArray(obj.body) &&
            typeof obj.prefix == "string" && obj.description == "string";
    }
    Snippet.isSnippet = isSnippet;
})(Snippet = exports.Snippet || (exports.Snippet = {}));
//# sourceMappingURL=snippet.js.map