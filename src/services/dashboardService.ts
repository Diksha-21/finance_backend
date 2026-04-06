import prisma from "../utils/prisma.js";
import { AppError } from "../utils/AppError.js";

export class DashboardService {
    private buildDateFilter(startDate?: string, endDate?: string) {
        const filter: any = {};

        if (startDate) {
            filter.date = { ...(filter.date ?? {}), gte: new Date(startDate) };
        }

        if (endDate) {
            filter.date = { ...(filter.date ?? {}), lte: new Date(endDate) };
        }

        return filter;
    }

    async getDashboardSummary(userId: string, startDate?: string, endDate?: string) {
        const dateFilter = this.buildDateFilter(startDate, endDate);

        const records = await prisma.financialRecord.findMany({
            where: { userId, ...dateFilter },
            select: { amount: true, type: true, date: true, category: true }
        });

        const totalIncome = records
            .filter((r: any) => r.type === "income")
            .reduce((sum: number, r: any) => sum + r.amount, 0);

        const totalExpenses = records
            .filter((r: any) => r.type === "expense")
            .reduce((sum: number, r: any) => sum + r.amount, 0);

        const netBalance = totalIncome - totalExpenses;
        const savingsRate = totalIncome > 0 ? (netBalance / totalIncome) * 100 : 0;

        const incomeCount = records.filter((r: any) => r.type === "income").length;
        const expenseCount = records.filter((r: any) => r.type === "expense").length;

        return {
            period: {
                startDate: startDate || "all time",
                endDate: endDate || "present"
            },
            totals: {
                totalIncome,
                totalExpenses,
                netBalance,
                savingsRate: Number(savingsRate.toFixed(2))
            },
            counts: {
                totalTransactions: records.length,
                incomeTransactions: incomeCount,
                expenseTransactions: expenseCount
            },
            averages: {
                averageIncome: incomeCount > 0 ? totalIncome / incomeCount : 0,
                averageExpense: expenseCount > 0 ? totalExpenses / expenseCount : 0
            }
        };
    }

    // ✅ Income vs Expense Comparison
    async getIncomeExpenseComparison(userId: string, startDate?: string, endDate?: string) {
        const dateFilter = this.buildDateFilter(startDate, endDate);

        const records = await prisma.financialRecord.groupBy({
            by: ["type"],
            where: { userId, ...dateFilter },
            _sum: { amount: true },
            _count: { amount: true }
        });

        const incomeData = records.find((r: any) => r.type === "income");
        const expenseData = records.find((r: any) => r.type === "expense");

        return {
            income: {
                total: incomeData?._sum?.amount || 0,
                count: incomeData?._count?.amount || 0
            },
            expenses: {
                total: expenseData?._sum?.amount || 0,
                count: expenseData?._count?.amount || 0
            },
            ratio: {
                incomeToExpense: expenseData?._sum?.amount
                    ? ((incomeData?._sum?.amount || 0) / expenseData._sum.amount).toFixed(2)
                    : "N/A",
                expenseToIncome: incomeData?._sum?.amount
                    ? ((expenseData?._sum?.amount || 0) / incomeData._sum.amount).toFixed(2)
                    : "N/A"
            }
        };
    }

    // ✅ Category Breakdown
    async getCategoryBreakdown(userId: string, startDate?: string, endDate?: string, type?: "income" | "expense") {
        const dateFilter = this.buildDateFilter(startDate, endDate);
        const typeFilter = type ? { type } : {};

        const categoryData = await prisma.financialRecord.groupBy({
            by: ["category"],
            where: { userId, ...dateFilter, ...typeFilter },
            _sum: { amount: true },
            _count: { amount: true },
            orderBy: { _sum: { amount: "desc" } },
            take: 20
        });

        const total = categoryData.reduce(
            (sum: number, cat: any) => sum + (cat._sum.amount || 0),
            0
        );

        return categoryData.map((cat: any) => ({
            category: cat.category,
            total: cat._sum.amount || 0,
            count: cat._count.amount || 0,
            percentage: total > 0
                ? ((cat._sum.amount || 0) / total) * 100
                : 0
        }));
    }

    // ✅ Monthly Trends
    async getMonthlyTrends(userId: string, months: number = 6) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setMonth(endDate.getMonth() - months);

        const records = await prisma.financialRecord.findMany({
            where: {
                userId,
                date: { gte: startDate, lte: endDate }
            },
            select: { amount: true, type: true, date: true }
        });

        const monthlyData: Record<string, any> = {};

        for (let i = 0; i <= months; i++) {
            const monthDate = new Date(startDate);
            monthDate.setMonth(startDate.getMonth() + i);

            const key = `${monthDate.getFullYear()}-${monthDate.getMonth() + 1}`;

            monthlyData[key] = {
                month: monthDate.toLocaleString("default", { month: "long" }),
                year: monthDate.getFullYear(),
                income: 0,
                expenses: 0,
                net: 0
            };
        }

        records.forEach((record: any) => {
            const date = new Date(record.date);
            const key = `${date.getFullYear()}-${date.getMonth() + 1}`;

            if (monthlyData[key]) {
                if (record.type === "income") {
                    monthlyData[key].income += record.amount;
                } else {
                    monthlyData[key].expenses += record.amount;
                }

                monthlyData[key].net =
                    monthlyData[key].income - monthlyData[key].expenses;
            }
        });

        return Object.values(monthlyData);
    }

    // ✅ Weekly Trends
    async getWeeklyTrends(userId: string, weeks: number = 4) {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - weeks * 7);

        const records = await prisma.financialRecord.findMany({
            where: {
                userId,
                date: { gte: startDate, lte: endDate }
            },
            select: { amount: true, type: true, date: true }
        });

        const weeklyData: Record<string, any> = {};

        for (let i = 0; i < weeks; i++) {
            const weekStart = new Date(startDate);
            weekStart.setDate(startDate.getDate() + i * 7);

            const key = `week-${i + 1}`;

            weeklyData[key] = {
                week: i + 1,
                startDate: weekStart.toISOString().split("T")[0],
                income: 0,
                expenses: 0,
                net: 0
            };
        }

        records.forEach((record: any) => {
            const recordDate = new Date(record.date);
            const diffDays = Math.floor(
                (recordDate.getTime() - startDate.getTime()) /
                (1000 * 60 * 60 * 24)
            );

            const weekIndex = Math.floor(diffDays / 7);
            const key = `week-${weekIndex + 1}`;

            if (weeklyData[key]) {
                if (record.type === "income") {
                    weeklyData[key].income += record.amount;
                } else {
                    weeklyData[key].expenses += record.amount;
                }

                weeklyData[key].net =
                    weeklyData[key].income - weeklyData[key].expenses;
            }
        });

        return Object.values(weeklyData);
    }

    // ✅ Recent Transactions
    async getRecentTransactions(userId: string, limit: number = 10) {
        return prisma.financialRecord.findMany({
            where: { userId },
            orderBy: { date: "desc" },
            take: limit,
            include: {
                user: { select: { name: true } }
            }
        });
    }

    // ✅ Top Categories
    async getTopCategories(userId: string, limit: number = 5, type?: "income" | "expense") {
        const typeFilter = type ? { type } : {};

        const topCategories = await prisma.financialRecord.groupBy({
            by: ["category"],
            where: { userId, ...typeFilter },
            _sum: { amount: true },
            _count: { amount: true },
            orderBy: { _sum: { amount: "desc" } },
            take: limit
        });

        const total = topCategories.reduce(
            (sum: number, cat: any) => sum + (cat._sum.amount || 0),
            0
        );

        return topCategories.map((cat: any) => ({
            category: cat.category,
            total: cat._sum.amount || 0,
            count: cat._count.amount || 0,
            percentage: total > 0
                ? ((cat._sum.amount || 0) / total) * 100
                : 0
        }));
    }

    // ✅ Cumulative Balance
    async getCumulativeBalance(userId: string, startDate?: string, endDate?: string) {
        const dateFilter = this.buildDateFilter(startDate, endDate);

        const records = await prisma.financialRecord.findMany({
            where: { userId, ...dateFilter },
            select: { amount: true, type: true }
        });

        const balance = records.reduce(
            (sum: number, r: any) =>
                sum + (r.type === "income" ? r.amount : -r.amount),
            0
        );

        return { balance };
    }

    // ✅ Export Data
    async exportDashboardData(userId: string) {
        return prisma.financialRecord.findMany({
            where: { userId },
            orderBy: { date: "desc" }
        });
    }
}