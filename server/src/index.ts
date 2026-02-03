import { httpServer, io, realtimeManager } from "./start.js";

io.on("connection", (socket) => {
    console.log(`Connected: ${socket.id}`);

    socket.on("join-test", ({ code, playerName }: { code: string; playerName: string }) => {
        realtimeManager.joinRoom(code, playerName, socket.id);
        console.log(`${playerName} joined room ${code}`);
        realtimeManager.sendToRoom(code, "player-joined", {
            player: { name: playerName, score: 0 },
        });
    });
});

const PORT: number = 8080;
httpServer.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
});
