import { Router } from 'express';
import { DashboardController } from "../controllers/dashboardController.js";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { validate } from "../middleware/validation.js";
import { dashboardSchema } from "../models/dashboardSchema.js";

export const dashboardRoutes = Router();
const dashboardController = new DashboardController();

dashboardRoutes.use(authenticate);

dashboardRoutes.get('/summary',
    requireRole(['viewer', 'analyst', 'admin']),
    validate(dashboardSchema.dateRange, 'query'),
    dashboardController.getDashboardSummary
);

dashboardRoutes.get('/comparison',
    requireRole(['viewer', 'analyst', 'admin']),
    validate(dashboardSchema.dateRange, 'query'),
    dashboardController.getIncomeExpenseComparison
);

dashboardRoutes.get("/categories",
    requireRole(['viewer', 'analyst', 'admin']),
    validate(dashboardSchema.categoryFilter, 'query'),
    dashboardController.getCategoryBreakdown
);

dashboardRoutes.get("/trends/monthly",
    requireRole(['analyst', 'admin', 'viewer']),
    validate(dashboardSchema.trendsFilter, 'query'),
    dashboardController.getMonthlyTrends
);

dashboardRoutes.get("/recent", 
    requireRole(['viewer', 'analyst', 'admin']),
    validate(dashboardSchema.recentFilter, 'query'),
    dashboardController.getRecentTransactions
);

dashboardRoutes.get("/top-categories", 
    requireRole(['viewer', 'analyst', 'admin']),
    dashboardController.getTopCategories
);

dashboardRoutes.get("/export/summary",
    requireRole(['analyst', 'admin']),
    dashboardController.exportDashboardData
);
