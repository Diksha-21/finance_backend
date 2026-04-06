import { z } from 'zod';

export const dashboardSchema = {
    dateRange: z.object({
        query: z.object({
            startDate: z.coerce.date().optional(),
            endDate: z.coerce.date().optional(),
        })
    }),

    categoryFilter: z.object({
        query: z.object({
            startDate: z.coerce.date().optional(),
            endDate: z.coerce.date().optional(),
            type: z.enum(['income', 'expense']).optional()
        })
    }),

    trendsFilter: z.object({
        query: z.object({
            months: z.coerce.number().optional(),
            weeks: z.coerce.number().optional()
        })
    }),

    recentFilter: z.object({
        query: z.object({
            limit: z.string().regex(/^\d+$/).optional()
        })
    })
};