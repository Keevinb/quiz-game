import "express-session";

declare module "express-session" {
    interface SessionData {
        playerId: string;
        playName: string;
        admin: boolean;
    }
}
