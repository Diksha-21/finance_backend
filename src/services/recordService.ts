import prisma from "../utils/prisma.js";
import { AppError } from "../utils/AppError.js";

export class RecordService {
    async createRecord(recordData: {
        amount: number;
        type: 'income' | 'expense';
        category: string;
        date: string;
        description?: string;
        userId: string;
    }) {
        const user = await prisma.user.findUnique({
            where: { id: recordData.userId }
        });

        if (!user) {
            throw new AppError("User not found", 404);
        }

        if (user.status === 'inactive') {
            throw new AppError("Inactive users can't create records", 403);
        }

        const record = await prisma.financialRecord.create({
            data: {
                amount: recordData.amount,
                type: recordData.type,
                category: recordData.category,
                date: new Date(recordData.date),
                description: recordData.description ?? null,
                userId: recordData.userId
            }, 
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });
        return record;
    }

    async getRecords(filters: {
        userId?: string;
        page: number;
        limit: number;
        type?: string;
        category?: string;
        startDate?: string;
        endDate?: string;
        sortBy: string;
        sortOrder: 'asc' | 'desc';
    }) {
        const { page, limit, sortBy, sortOrder } = filters;
        const skip = (page - 1) * limit;

        const where: any = {};

        if (filters.userId) {
            where.userId = filters.userId;
        }

        if (filters.type) {
            where.type = filters.type;
        }

        if (filters.category) {
            where.category = filters.category;
        }

        if (filters.startDate || filters.endDate) {
            where.date = {};
            if (filters.startDate) {
                where.date.gte = new Date(filters.startDate);
            }

            if (filters.endDate) {
                where.date.lte = new Date(filters.endDate);
            }
        }

        const orderBy: any = {};
        orderBy[sortBy] = sortOrder;

        const [records, total] = await Promise.all([
            prisma.financialRecord.findMany({
                where,
                skip,
                take: limit,
                orderBy,
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true
                        }
                    }
                }
            }),
            prisma.financialRecord.count({ where })
        ]);

        const summary = await this.getRecordSummary(where);
        

        return {
            records,
            summary,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total/limit)
            }
        };
    }

    private async getRecordSummary(where: any) {
        const allRecords = await prisma.financialRecord.findMany({
            where,
            select: {
                amount: true,
                type: true
            }
        });

        const totalIncome = allRecords
        .filter((r: any) => r.type === 'income')
        .reduce((sum: number, r: any) => sum + r.amount, 0);

        const totalExpenses = allRecords
        .filter((r: any) => r.type === "expense")
        .reduce((sum: number, r: any) => sum + r.amount, 0);

        return {
            totalIncome,
            totalExpenses,
            netBalance: totalIncome - totalExpenses,
            totalRecords: allRecords.length
        };
    }

    async getRecordById(recordId: string) {
        const record = await prisma.financialRecord.findUnique({
            where: { id: recordId },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        if (!record) {
            throw new AppError("Record not found", 404);
        }

        return record;
    }

    async updateRecord(recordId: string, updateData: {
        amount?: number;
        type?: 'income' | 'expense';
        category?: string;
        date?: string;
        description?: string;
    }) {
        await this.getRecordById(recordId);

        const data: any = { ...updateData };
        if(updateData.date) {
            data.date = new Date(updateData.date);
        }

        const record = await prisma.financialRecord.update({
            where: { id: recordId },
            data,
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true
                    }
                }
            }
        });

        return record;
    }

    async deleteRecord(recordId: string) {
        await this.getRecordById(recordId);

        await prisma.financialRecord.delete({
            where: { id: recordId }
        });

        return true;
    }

    async bulkDeleteRecords(recordIds: string[]) {
        const records = await prisma.financialRecord.findMany({
            where: { id: { in: recordIds } }
        });

        if (records.length !== recordIds.length) {
            throw new AppError("Some records were not found", 404);
        }

        await prisma.financialRecord.deleteMany({
            where: { id: { in: recordIds } }
        });

        return true;
    }

    async getCategorySummary(userId: string) {
        const records = await prisma.financialRecord.findMany({
            where: { userId },
            select: {
                category: true,
                type: true,
                amount: true
            }
        });

        const summary = records.reduce((acc: any, record: any) => {
            const key = `${record.type}_${record.category}`;

            if(!acc[key]) {
                acc[key] = {
                    category: record.category,
                    type: record.type,
                    total: 0,
                    count: 0
                };
            }

            acc[key].total += record.amount;
            acc[key].count += 1;
            return acc;
        }, {});

        return Object.values(summary);
    }
}