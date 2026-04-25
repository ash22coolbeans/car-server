const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
    cors: { origin: "*" }
});

/* ================= ROOMS ================= */
const rooms = {}; // roomId -> players

io.on("connection", (socket) => {

    socket.on("joinRoom", ({ roomId, username }) => {

        socket.roomId = roomId;
        socket.username = username;

        if (!rooms[roomId]) {
            rooms[roomId] = {};
        }

        rooms[roomId][socket.id] = {
            username,
            x: 0,
            z: 0,
            rot: 0
        };

        socket.join(roomId);

        // send current players in room
        socket.emit("currentPlayers", rooms[roomId]);

        // notify others
        socket.to(roomId).emit("newPlayer", {
            id: socket.id,
            data: rooms[roomId][socket.id]
        });
    });

    socket.on("update", (data) => {
        const roomId = socket.roomId;
        if (!roomId || !rooms[roomId]) return;

        rooms[roomId][socket.id] = {
            ...rooms[roomId][socket.id],
            ...data
        };

        socket.to(roomId).emit("playerMoved", {
            id: socket.id,
            data: rooms[roomId][socket.id]
        });
    });

    socket.on("disconnect", () => {
        const roomId = socket.roomId;
        if (!roomId || !rooms[roomId]) return;

        delete rooms[roomId][socket.id];
        io.to(roomId).emit("playerDisconnected", socket.id);
    });
});

server.listen(process.env.PORT || 3000, () => {
    console.log("Server running");
});
