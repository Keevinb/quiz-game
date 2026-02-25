declare namespace NodeJS {
    interface ProcessEnv {
        SESSION_SECRET: string;
        CLIENT_URL: string;
        DATABASE_URL: string;
        PORT: number;
        NODE_ENV: string;
        ADMIN_USERNAME: string;
        ADMIN_PASSWORD: string;
    }
}
