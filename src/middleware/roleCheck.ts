import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";

export const requireRole = (allowedRoles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {

        if(!req.user) {
            return next(new AppError("Not authenticated. Please log in.", 401));
        }

        if(!allowedRoles.includes(req.user.role)) {
            return next(new AppError(`Access denied. Required roles: ${allowedRoles.join(', ')}. Your role: ${req.user.role}`, 403));
        }

        next();
    };
};

export const requireOwnership = (
    getResourceUserId: (req: Request) => Promise<string>
) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) {
                return next(new AppError("Not authenticated. Please log in.", 401));
            }

            if (req.user.role === "admin") {
                return next();
            }

            const resourceUserId = await getResourceUserId(req);

            if(req.user.id !== resourceUserId) {
                return next(new AppError("You do not have permission to access this resource", 403));
            }

            next();
        } catch (error) {
            next(error);
        }
    };
};

export const requireMinimumRole = (minimumRole: 'viewer' | 'analyst' | 'admin') => {
    const roleHierarchy: Record<string, number> ={
        viewer: 1,
        analyst: 2,
        admin: 3
    };

    return (req: Request, res: Response, next: NextFunction) => {
        if(!req.user) {
            return next(new AppError("Not authenticated. Please log in.", 401));
        }

        const userRoleLevel = roleHierarchy[req.user.role];
        const requiredRoleLevel = roleHierarchy[minimumRole];

        if(!userRoleLevel || !requiredRoleLevel) {
            return next(new AppError("Invalid role configuration", 500));
        }


        if (userRoleLevel < requiredRoleLevel) {
            return next(new AppError(`Access Denied. Minimum required role: ${minimumRole}. Your role: ${req.user.role}`, 403));
        }

        next();
    };
};

export const requiredPermissions = (requiredPermissions: string[]) => {
    const rolePermissions: Record<string, string[]> = {
        viewer: ['view:records', 'view:dashboard'],
        analyst: ['view:records', 'view:dashboard', 'create:records', 'view:insights'],
        admin: ['*']
    };

    return (req: Request, res: Response, next: NextFunction) => {
        if(!req.user) {
            return next(new AppError("Not authenticated. Please log in.", 401));
        }

        const userPermissions = rolePermissions[req.user.role] || [];

        if(userPermissions.includes("*")) {
            return next();
        }

        const hasAllPermissions = requiredPermissions.every(permission => userPermissions.includes(permission));

        if(!hasAllPermissions) {
            return next(new AppError(`Access denied. Required permissions: ${requiredPermissions.join(", ")}`, 403));
        }

        next();
    };
};
