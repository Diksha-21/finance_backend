import jwt from "jsonwebtoken";
import type { Token } from "typescript";

interface TokenPayload {
    id: string;
    email: string;
    role: string;
}

export const generateToken = (payload: TokenPayload): string => {
    const secret = process.env.JWT_SECRET;

    if(!secret) {
        throw new Error("JWT_SECRET is not defined in environment variables");
    }

    const expiresIn = process.env.JWT_EXPIRES_IN || '7d';

    return (jwt as any).sign(payload, secret, { expiresIn });
};

export const verifyToken = (token: string): TokenPayload => {
    const secret = process.env.JWT_SECRET;

    if(!secret) {
        throw new Error("JWT_SECRET is not defined in equivalent variables");
    }

    try {
        return (jwt as any).verify(token, secret) as TokenPayload;
    } catch (error) {
        throw new Error("Invalid or expired token");
    }
};