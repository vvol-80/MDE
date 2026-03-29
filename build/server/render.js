"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const net = require("net");
const marked = require("marked");
function createRenderServer(port) {
    port = port ? port : 7085;
    let server = net.createServer((socket) => {
        socket.on("data", (data) => {
            socket.end(marked(data.toString()));
        });
    }).on("error", (err) => {
        throw err;
    });
    server.listen({
        host: "localhost",
        port: port,
        exclusive: true
    }, () => {
        console.log("opened server on", server.address());
    });
    return server;
}
exports.default = createRenderServer;
//# sourceMappingURL=render.js.map