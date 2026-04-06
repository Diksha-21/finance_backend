import type { Request, Response, NextFunction } from "express";
import { DashboardService } from "../services/dashboardService.js";
import { AppError } from "../utils/AppError.js";

export class DashboardController {
    private dashboardService: DashboardService;

    constructor() {
        this.dashboardService = new DashboardService();
    }

    getDashboardSummary = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const { startDate, endDate } = req.query;
            const summary = await this.dashboardService.getDashboardSummary(
                req.user.id,
                startDate as string,
                endDate as string
            );

            res.status(200).json({
                status: "success",
                data: summary
            });
        } catch (error) {
            next(error);
        }
    };

    getIncomeExpenseComparison = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const { startDate, endDate } = req.query;
            const comparison = await this.dashboardService.getIncomeExpenseComparison(
                req.user.id,
                startDate as string,
                endDate as string
            );

            res.status(200).json({
                status: "success",
                data: comparison
            }); 
        } catch (error) {
            next(error);
        }
    }

    getCategoryBreakdown = async (req: Request, res: Response, next: NextFunction) => {
        try  {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const { startDate, endDate, type } = req.query;
            const breakdown = await this.dashboardService.getCategoryBreakdown(
                req.user.id,
                startDate as string, 
                endDate as string,
                type as 'income' | 'expense'
            );

            res.status(200).json({
                status: "success",
                data: breakdown
            });
        } catch (error) {
            next(error);
        }
    };

    getMonthlyTrends = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const { months = 6 } = req.query;
            const trends = await this.dashboardService.getMonthlyTrends(
                req.user.id,
                Number(months)
            );

            res.status(200).json({
                status: "success",
                data: trends
            });
        } catch (error) {
            next(error);
        }
    };

    getWeeklyTrends = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const { weeks = 4 } = req.query;
            const trends = await this.dashboardService.getWeeklyTrends(
                req.user.id,
                Number(weeks)
            );

            res.status(200).json({
                status: "success",
                data: trends
            });
        } catch (error) {
            next(error);
        }
    };

    getRecentTransactions = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const { limit = 10 } = req.query;
            const transactions = await this.dashboardService.getRecentTransactions(
                req.user.id,
                Number(limit)
            );

            res.status(200).json({
                status: "success",
                data: transactions
            });
        } catch (error) {
            next(error);
        }
    };

    getTopCategories = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const { limit = 5, type } = req.query;
            const topCategories = await this.dashboardService.getTopCategories(
                req.user.id,
                Number(limit),
                type as 'income' | 'expense'
            );

            res.status(200).json({
                status: "success",
                data: topCategories
            });
        } catch (error) {
            next(error);
        }
    };

    getCumulativeBalance = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const { startDate, endDate } = req.query;
            const balance = await this.dashboardService.getCumulativeBalance(
                req.user.id,
                startDate as string,
                endDate as string
            );

            res.status(200).json({
                status: "success",
                data: balance
            });
        } catch (error) {
            next(error);
        }
    };

    exportDashboardData = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const exportData = await this.dashboardService.exportDashboardData(req.user.id);

            res.status(200).json({
                status: "success",
                message: "Dashboard data exported successfully",
                data: exportData
            });
        } catch (error) {
            next(error);
        }
    };
}