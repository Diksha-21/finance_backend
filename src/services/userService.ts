import prisma from "../utils/prisma.js";
import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";

export class UserService {
    async createUser(userData: {
        email: string;
        password: string;
        name: string;
        role?: 'viewer' | 'analyst' | 'admin';
    }) {
        const existingUser = await prisma.user.findUnique({
            where: { email: userData.email }
        });

        if (existingUser) {
            throw new AppError("User with this email already exists", 400);
        }

        const hashedPassword = await bcrypt.hash(userData.password, 12);

        const user = await prisma.user.create({
            data: {
                email: userData.email,
                password: hashedPassword,
                name: userData.name,
                role: userData.role || 'viewer'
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

        return user;
    }

    async getAllUsers(filters: {
        page: number;
        limit: number;
        status?: string;
        role?: string;
    }) {
        const { page, limit, status, role } = filters;
        const skip = (page - 1) * limit;

        const where: any = {};
        if (status) where.status = status;
        if (role)  where.role = role;

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                skip,
                take: limit,
                select: {
                    id: true,
                    email: true,
                    name: true,
                    role: true,
                    status: true,
                    createdAt: true,
                    updatedAt: true,
                    _count: {
                        select: { records: true }
                    }
                },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.user.count({ where })
        ]);

        return {
            users,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        };
    }

    async getUserById(userId: string) {
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true,
                createdAt: true,
                updatedAt: true,
                _count: {
                    select: { records: true }
                }
            }
        });

        if(!user) {
            throw new AppError("User not found", 404);
        }

        return user;
    }

    async updateUser(userId: string, data: any) {

        if(!data || Object.keys(data).length === 0) {
            throw new AppError("No data provided for update", 400);
        }

        if(data.email) {
            const existingUser = await prisma.user.findUnique({
                where: { email: data.email } 
            });

            if(existingUser && existingUser.id !== userId) {
                throw new AppError("Email already in use", 400);
            }
        }

        if(data.password) {
            const bcrypt = await import("bcryptjs");
            data.password = await bcrypt.hash(data.password, 12);
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data,
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true,
                updatedAt: true
            }
        });
        return updatedUser;
    }

    async updateUserStatus(userId: string, status: 'active' | 'inactive') {
        await this.getUserById(userId);

        const user = await prisma.user.update({
            where: { id: userId },
            data: { status },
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

        return user;
    }

    async assignRole(userId: string, role: 'viewer' | 'analyst' | 'admin') {
        
        const validateRoles = ['viewer', 'analyst', 'admin'];
        if(!validateRoles.includes(role)) {
            throw new AppError("Invalid role provided", 400);
        } 

        const user = await prisma.user.findUnique({
            where: { id: userId }
        });

        if(!user) {
            throw new AppError("User not found", 404);
        }

        if(user.role === role) {
            throw new AppError(`User already has role ${role}`, 400);
        }

        const updatedUser = await prisma.user.update({
            where: { id: userId },
            data: { role },
            select: {
                id: true,
                email: true,
                name: true,
                role: true,
                status: true
            }
        });
        return updatedUser;
    }

    async deleteUser(userId: string, hardDelete: boolean = false) {
        await this.getUserById(userId);

        if (hardDelete) {
            await prisma.user.delete({
                where: { id: userId }
            });
        } else {
            await prisma.user.update({
                where: { id: userId },
                data: { status: 'inactive' }
            });
        }

        return true;
    }

    async getUserByEmail(email: string) {
        const user = await prisma.user.findUnique({
            where: { email },
            include: {
                _count: {
                    select: { records: true }
                }
            }
        });

        return user;
    }
}