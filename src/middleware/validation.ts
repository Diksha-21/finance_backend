import type { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";
import type { ZodIssue, ZodTypeAny } from "zod";
import { AppError } from "../utils/AppError.js";

type ValidationSource = 'body' | 'query' | 'params' | 'headers';

export const validate = (schema: ZodTypeAny, source: ValidationSource = 'body') => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            let dataToValidate;
            switch(source) {
                case 'body':
                    dataToValidate = {body: req.body};
                    break;
                case 'query':
                    dataToValidate = { query: req.query };
                    break;
                case 'params':
                    dataToValidate = req.params;
                    break;
                case 'headers':
                    dataToValidate = req.headers;
                    break;
                default:
                    dataToValidate = req.body;
            }

            const validatedData: any = await schema.parseAsync(dataToValidate);

            switch(source) {
                case 'body':
                    req.body = validatedData.body;
                    break;
                case 'query':
                    break;
                case 'params':
                    req.params = validatedData;
                    break;
                case 'headers':
                    req.headers = validatedData;
                    break;
            }
            next();
        } catch (error) {
            if(error instanceof ZodError) {
                const formattedErrors = error.issues.map((issue: ZodIssue) => ({
                    field: issue.path.join("."),
                    message: issue.message,
                    code: issue.code
                }));

                next(new AppError(`Validation failed: ${JSON.stringify(formattedErrors)}`, 400));
            } else {
                next(error);
            }
        }
    };
};

export const validateMultiple = (schemas: Partial<Record<ValidationSource, ZodTypeAny>>) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const validationPromises = Object.entries(schemas).map(async([source, schema]) => {
                let dataToValidate;
                switch (source) {
                    case 'body':
                        dataToValidate = {body: req.body};
                        break;
                    case 'query':
                        dataToValidate = { query: req.query };
                        break;
                    case 'params':
                        dataToValidate = req.params;
                        break;
                    case 'headers':
                        dataToValidate = req.headers;
                        break;
                    default:
                        return;
                }

                const validatedData: any = await schema.parseAsync(dataToValidate);

                switch (source) {
                    case 'body':
                        req.body = validatedData.body;
                        break;
                    case 'query':
                        break;
                    case 'params':
                        req.params = validatedData;
                        break;
                    case 'headers':
                        req.headers = validatedData;
                        break;
                }
            });

            await Promise.all(validationPromises);
            next();
        } catch (error) {
            if(error instanceof ZodError) {
                const formattedErrors = error.issues.map((issue: ZodIssue) => ({
                    field: issue.path.join("."),
                    message: issue.message
                }));

                next(new AppError(`Validation failed: ${JSON.stringify(formattedErrors)}`, 400));
            } else {
                next(error);
            }
        }
    };
};

export const validateAsync = (
    validatorFn: (req: Request) => Promise<boolean>,
    errorMessage: string = 'Validation failed'
) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const isValid = await validatorFn(req);
            if(!isValid) {
                throw new AppError(errorMessage, 400);
            }
            next();
        } catch (error) {
            next(error);
        }
    };
};

export const sanitizeInput = (allowedFields: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if(req.body && typeof req.body === "object") {
            const sanitizedBody: any = {};

            allowedFields.forEach(field => {
                if (req.body[field] !== undefined) {
                    sanitizedBody[field] = req.body[field];
                }
            });

            req.body = sanitizedBody;
        }
        
        next();
    };
};

export const validateArray = (itemSchema: ZodTypeAny, maxItems: number = 100) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            const items = req.body;

            if (!Array.isArray(items)) {
                throw new AppError("Request body must be an array", 400);
            }

            if (items.length === 0) {
                throw new AppError("Array can't be empty", 400);
            }

            if (items.length > maxItems) {
                throw new AppError(`Maximum ${maxItems} items allowed`, 400);
            }

            const validatedItems = await Promise.all(
                items.map(item => itemSchema.parseAsync(item))
            );

            req.body = validatedItems;
            next();
        } catch (error) {
            if(error instanceof ZodError) {
                next(new AppError(`Invalid item in array: ${error.message}`, 400));
            } else {
                next(error);
            }
        }
    };
};