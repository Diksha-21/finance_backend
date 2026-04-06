import type { Request, Response, NextFunction } from "express";
import { UserService } from "../services/userService.js";
import { AppError } from "../utils/AppError.js";

// ✅ Define params type once
type UserParams = {
    id: string;
};

export class UserController {
    private userService: UserService;

    constructor() {
        this.userService = new UserService();
    }

    createUser = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const user = await this.userService.createUser(req.body);

            res.status(201).json({
                status: "success",
                message: "User created successfully",
                data: { user }
            });
        } catch (error) {
            next(error);
        }
    };

    getAllUsers = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { page = "1", limit = "10", status, role } = req.query;

            const result = await this.userService.getAllUsers({
                page: Number(page),
                limit: Number(limit),
                status: status as string,
                role: role as string
            });

            res.status(200).json({
                status: "success",
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    getUserById = async (
        req: Request<UserParams>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            if (!req.user) {
                return next(new AppError("Not authenticated. Please log in.", 401));
            }

            const currentUser = req.user;
            const userId = req.params.id;

            const targetUser = await this.userService.getUserById(userId);

            if (currentUser.id !== userId && currentUser.role !== "admin") {
                throw new AppError("You do not have permission to access this data", 403);
            }

            res.status(200).json({
                status: "success",
                data: { user: targetUser } 
            });
        } catch (error) {
            next(error);
        }
    };

    updateUser = async (
        req: Request<UserParams>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            if (!req.user) {
                return next(new AppError("Not authenticated. Please log in.", 401));
            }

            const currentUser = req.user;
            const userId = req.params.id;

            if (currentUser.id !== userId && currentUser.role !== "admin") {
                throw new AppError("You cannot update this user profile", 403);
            }

            const updatedUser = await this.userService.updateUser(userId, req.body);

            res.status(200).json({
                status: "success",
                message: "User updated successfully",
                data: { user: updatedUser } 
            });
        } catch (error) {
            next(error);
        }
    };

    deleteUser = async (
        req: Request<UserParams>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId = req.params.id;

            await this.userService.deleteUser(userId);

            res.status(200).json({
                status: "success",
                message: "User deleted successfully"
            });
        } catch (error) {
            next(error);
        }
    };

    updateUserStatus = async (
        req: Request<UserParams>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId = req.params.id;

            const user = await this.userService.updateUserStatus(
                userId,
                req.body.status
            );

            res.status(200).json({
                status: "success",
                message: "User status updated successfully",
                data: { user }
            });
        } catch (error) {
            next(error);
        }
    };

    assignRole = async (
        req: Request<UserParams>,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const userId = req.params.id;

            const user = await this.userService.assignRole(
                userId,
                req.body.role
            );

            res.status(200).json({
                status: "success",
                message: "User role assigned successfully",
                data: { user }
            });
        } catch (error) {
            next(error);
        }
    };
}