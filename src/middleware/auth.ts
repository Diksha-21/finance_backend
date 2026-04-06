import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { AppError } from "../utils/AppError.js";
import prisma from "../utils/prisma.js";

declare global {
    namespace Express {
        interface Request {
            user?: {
                id: string;
                email: string;
                role: string;
            };
        }
    }
}

interface JwtPayload {
    id: string;
    email: string;
    role: string;
    iat: number;
    exp: number;
}

export const authenticate = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            throw new AppError("No token provided. Please log in.", 401);
        }

        const token = authHeader.split(" ")[1];

        if(!token) {
            throw new AppError("No token provided. Please log in.", 401);
        }

        if(!process.env.JWT_SECRET) {
            console.error("JWT_SECRET is not defined in environment variables");
            throw new AppError("Internal server error", 500);
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET) as JwtPayload;

        const user = await prisma.user.findUnique({
            where: { id: decoded.id },
            select: {
                id: true,
                email: true,
                role: true,
                status: true
            }
        });

        if(!user) {
            throw new AppError("User no longer exists", 401);
        }

        if(user.status !== "active") {
            throw new AppError("Your account is inactive. Please contact admin.", 403);
        }

        req.user = {
            id: user.id,
            email: user.email,
            role: user.role
        };

        next();
    } catch (error) {
        if(error instanceof jwt.JsonWebTokenError) {
            next(new AppError("Invalid token. Please log in again.", 401));
        } else if (error instanceof jwt.TokenExpiredError) {
            next(new AppError("Token expired. Please log in again.", 401));
        } else {
            next(error);
        }
    }
};

export const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if(authHeader && authHeader.startsWith("Bearer ")) {
            const token = authHeader.split(" ")[1];

            if(token && process.env.JWT_SECRET) {
                try {
                    const decoded = jwt.verify(token, process.env.JWT_SECRET) as JwtPayload;

                    const user = await prisma.user.findUnique({
                        where: { id: decoded.id, status: "active" }
                    });

                    if(user) {
                        req.user = {
                            id: user.id,
                            email: user.email,
                            role: user.role
                        };
                    }
                } catch (error) {

                }
            }
        }

        next(); 
    } catch (error) {
        next();
    }
};