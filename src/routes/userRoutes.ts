import { Router } from "express";
import { UserController } from "../controllers/userController.js";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { validate } from "../middleware/validation.js";
import { userSchema } from "../models/userSchema.js";

export const userRoutes = Router();
const userController = new UserController();

userRoutes.use(authenticate);
userRoutes.post("/", 
    requireRole(['admin']),
    validate(userSchema.create),
    userController.createUser
);

userRoutes.get("/",
    requireRole(['admin']),
    userController.getAllUsers
);

userRoutes.delete("/:id",
    requireRole(['admin']),
    userController.deleteUser
);

userRoutes.get("/:id", 
    requireRole(['admin']),
    userController.getUserById
);

userRoutes.patch("/:id", 
    validate(userSchema.update),
    userController.updateUser
);

userRoutes.patch("/:id/status",
    requireRole(['admin']),
    validate(userSchema.updateStatus),
    userController.updateUserStatus
);

userRoutes.patch("/:id/role", 
    requireRole(['admin']),
    validate(userSchema.assignRole),
    userController.assignRole
);
