import { z } from 'zod';

export const recordSchema = {
    create: z.object({
        body: z.object({
            amount: z.number().positive("Amount must be positive"),
            type: z.enum(['income', 'expense']),
            category: z.string().min(1, 'Category is required'),
            date: z.string().datetime('Invalid date format'),
            description: z.string().optional()
        })
    }),

    update: z.object({
        body: z.object({
            amount: z.number().positive().optional(),
            type: z.enum(['income', 'expense']).optional(),
            category: z.string().min(1).optional(),
            date: z.string().datetime().optional(),
            description: z.string().optional()
        })
    }),

    list: z.object({
        query: z.object({
            page: z.string().regex(/^\d+$/).optional(),
            limit: z.string().regex(/^\d+$/).optional(),
            type: z.enum(['income', 'expense']).optional(),
            category: z.string().optional(),
            startDate: z.string().datetime().optional(),
            endDate: z.string().datetime().optional(),
            sortBy: z.enum(['date', 'amount', 'category']).optional(),
            sortOrder: z.enum(['asc', 'desc']).optional()
        })
    }),

    bulkDelete: z.object({
        body: z.object({
            recordIds: z.array(z.string()).min(1, "At least one record ID is required")
        })
    })
};
