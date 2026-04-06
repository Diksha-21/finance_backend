import type { Request, Response, NextFunction } from "express";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import prisma from "../utils/prisma.js";
import { generateToken } from "../utils/jwtUtils.js";

export class AuthController {
  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        throw new AppError("Please provide email and password", 400);
      }

      const user = await prisma.user.findUnique({
        where: { email }
      });

      if (!user || user.status !== "active") {
        throw new AppError("Invalid email or password", 401);
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        throw new AppError("Invalid email or password", 401);
      }

      // Generate token using our utility
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role
      });

      res.status(200).json({
        status: "success",
        message: "Logged in Successfully",
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password, name } = req.body;

      if (!email || !password || !name) {
        throw new AppError("Please provide email, password and name", 400);
      }

      const existingUser = await prisma.user.findUnique({
        where: { email }
      });

      if (existingUser) {
        throw new AppError("User already exists", 400);
      }

      const hashedPassword = await bcrypt.hash(password, 12);

      const user = await prisma.user.create({
        data: {
          email,
          password: hashedPassword,
          name,
          role: "viewer",
          status: "active"
        },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
          createdAt: true,
          updatedAt: true
        }
      });

      // Generate token using our utility
      const token = generateToken({
        id: user.id,
        email: user.email,
        role: user.role
      });

      res.status(201).json({
        status: "success",
        message: "User registered successfully",
        data: { token, user }
      });
    } catch (error) {
      next(error);
    }
  };
}