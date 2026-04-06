import { z } from 'zod';

export const userSchema = {
    create: z.object({
        body: z.object({
            email: z.string().email('Invalid email format'),
            password: z.string().min(8, "Password must be at least 8 characters"),
            name: z.string().min(2),
            role: z.enum(['viewer', 'analyst', 'admin']).optional().default('viewer')
        })
    }),

    update: z.object({
        body: z.object({
            name: z.string().min(2).optional(),
            email: z.string().email("Invalid email format").optional(),
            password: z.string().min(8).optional()
        })
    }),

    updateStatus: z.object({
        body: z.object({
            status: z.enum(['active', 'inactive'])
        })
    }),

    assignRole: z.object({
        body: z.object({
            role: z.enum(['viewer', 'analyst', 'admin'])
        })
    })
};
