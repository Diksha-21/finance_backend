import app from "./app.js";
import { PrismaClient } from "@prisma/client";
import { Server } from "http";

const prisma = new PrismaClient();

process.on('uncaughtException', (err) => {
    console.error('Uncaught Exception! Shutting down...');
    console.error(err.name, err.message, err.stack);
    process.exit(1);
});

const PORT = process.env.PORT || 5000;

const server: Server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

process.on('unhandledRejection', (err: Error) => {
    console.error("Unhandled Rejection! Shutting down...");
    console.error(err.name, err.message);
    server.close(() => {
        process.exit(1);
    });
});

process.on('SIGTERM', () => {
    console.log("SIGTERM  received. Shutting down gracefully");
    server.close(() => {
        process.exit(1);
    });
});
