const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: { origin: "*" }
});

const players = {};

io.on("connection", (socket) => {
    console.log("Player connected:", socket.id);

    // add player
    players[socket.id] = {
        x: 0,
        z: 0,
        rot: 0
    };

    // send existing players
    socket.emit("currentPlayers", players);

    // broadcast new player
    socket.broadcast.emit("newPlayer", {
        id: socket.id,
        data: players[socket.id]
    });

    // receive movement
    socket.on("update", (data) => {
        if (players[socket.id]) {
            players[socket.id] = data;
            socket.broadcast.emit("playerMoved", {
                id: socket.id,
                data
            });
        }
    });

    socket.on("disconnect", () => {
        delete players[socket.id];
        io.emit("playerDisconnected", socket.id);
    });
});

server.listen(process.env.PORT || 3000, () => {
    console.log("Server running");
});