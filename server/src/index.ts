import { PlayerStatus } from "../../shared/game/model.js";
import { httpServer, io, broadcaster } from "./start.js";

io.on("connection", (socket) => {
    console.log(`Connected: ${socket.id}`);

    socket.on("join-test", (code, playerName) => {
        broadcaster.joinRoom(code, playerName, socket.id);
        console.log(`${playerName} joined room ${code}`);
        broadcaster.sendToRoom(code, "player-joined", {
            id: "test-id",
            name: playerName,
            score: 0,
            status: PlayerStatus.Lobby,
        });
    });
});

const PORT: number = 8080;
httpServer.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
});
