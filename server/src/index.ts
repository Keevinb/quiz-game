import { httpServer } from "./start.js";

const PORT: number = process.env.PORT;
if (!PORT) {
    throw new Error("PORT environment variable is not defined");
}
httpServer.listen(PORT, () => {
    console.log(`listening on port ${PORT}`);
});
