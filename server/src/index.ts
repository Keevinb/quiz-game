import { httpServer } from "./start.js";

const PORT: number = 8080;
httpServer.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
});
