import express from 'express';
import type { Application, Request, Response, NextFunction } from 'express';
import cors from "cors";
import dotenv from "dotenv";
import helmet from "helmet";
import compression from "compression";
import { userRoutes } from "./routes/userRoutes.js";
import { recordRoutes } from "./routes/recordRoutes.js";
import { dashboardRoutes } from './routes/dashboardRoutes.js';
import { errorHandler } from "./middleware/errorHandler.js";
import { AppError } from "./utils/AppError.js";
import { AuthController } from './controllers/authController.js';

dotenv.config();

class App {
    public app: Application;

    constructor() {
        this.app = express();
        this.initializeMiddleware();
        this.initializeRoutes();
        this.initializeErrorHandling();
    }

    private initializeMiddleware(): void {
        this.app.use(helmet());

        this.app.use(cors({
            origin: process.env.FRONTEND_URL || "*",
            credentials: true
        }));

        this.app.use(compression());
        this.app.use(express.json({ limit: "10mb" }));
        this.app.use(express.urlencoded({ extended: true, limit: "10mb" }));

        this.app.use((req: Request, res: Response, next: NextFunction) => {
            console.log(`${new Date().toISOString()}-${req.method} ${req.path}`);
            next();
        });

        this.app.get("/health", (req: Request, res: Response) => {
            res.status(200).json({
                status: "ok",
                timestamp: new Date().toISOString(),
                uptime: process.uptime()
            }); 
        });
    }


    private initializeRoutes(): void {
        const authController = new AuthController();
        const apiPrefix = "/api/v1";

        this.app.post(`${apiPrefix}/auth/login`, authController.login);
        this.app.post(`${apiPrefix}/auth/register`, authController.register);

        this.app.use(`${apiPrefix}/users`, userRoutes);
        this.app.use(`${apiPrefix}/records`, recordRoutes);
        this.app.use(`${apiPrefix}/dashboard`, dashboardRoutes);

        this.app.get("/", (req: Request, res: Response) => {
            res.json({
                name: "Finance backend API",
                version: "1.0.0",
                status: "running",
                endpoints: {
                    users: `${apiPrefix}/users`,
                    records: `${apiPrefix}/records`,
                    dashboard: `${apiPrefix}/dashboard`,
                    health: "/health"
                }
            });
        }); 

        this.app.use((req: Request, res: Response, next: NextFunction) => {
            next(new AppError(`Cannot find ${req.originalUrl} on this server`, 404));
        });
    }

    private initializeErrorHandling(): void {
        this.app.use(errorHandler);
    }
}

const appInstance = new App();
export default appInstance.app;