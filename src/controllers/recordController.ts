import type { Request, Response, NextFunction } from "express";
import { RecordService } from "../services/recordService.js";
import { AppError } from "../utils/AppError.js";

export class RecordController {
    private recordService: RecordService;

    constructor() {
        this.recordService = new RecordService();
    }

    createRecord = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const userId = req.user.id;
            const record = await this.recordService.createRecord({
                ...req.body,
                userId
            });

            res.status(201).json({
                status: "success",
                message: "Record created successfully",
                data: { record }
            });
        } catch (error) {
            next(error);
        }
    };

    getRecords = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const user = req.user;

            const {
                page = 1,
                limit = 10,
                type,
                category,
                startDate,
                endDate,
                sortBy = "date",
                sortOrder = "desc"
            } = req.query;

            const result = await this.recordService.getRecords({
                ...(user.role !== "admin" ? { userId: user.id } : {}),
                page: Number(page),
                limit: Number(limit),
                type: type as string,
                category: category as string,
                startDate: startDate as string,
                endDate: endDate as string,
                sortBy: sortBy as string,
                sortOrder: sortOrder as 'asc' | 'desc'
            });

            res.status(200).json({
                status: "success",
                data: result
            });
        } catch (error) {
            next(error);
        }
    };

    getRecordById = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const user = req.user;

            const recordId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            if (!recordId) return next(new AppError("Record ID is required", 400));

            const record = await this.recordService.getRecordById(recordId);

            if (record.userId !== user.id && user.role !== "admin") {
                throw new AppError("You do not have access to this record", 403);
            }

            res.status(200).json({
                status: "success",
                data: { record }
            });
        } catch (error) {
            next(error);
        }
    };

    updateRecord = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const user = req.user;

            const recordId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            if (!recordId) return next(new AppError("Record ID is required", 400));

            const record = await this.recordService.getRecordById(recordId);

            if (record.userId !== user.id && user.role !== "admin") {
                throw new AppError("You can only update your own records", 403);
            }

            const updatedRecord = await this.recordService.updateRecord(recordId, req.body);

            res.status(200).json({
                status: "success",
                message: "Record updated successfully",
                data: { record: updatedRecord }
            });
        } catch (error) {
            next(error);
        }
    };

    deleteRecord = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const user = req.user;

            const recordId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
            if (!recordId) return next(new AppError("Record ID is required", 400));

            const record = await this.recordService.getRecordById(recordId);

            if (record.userId !== user.id && user.role !== "admin") {
                throw new AppError("You can only delete your own records", 403);
            }

            await this.recordService.deleteRecord(recordId);
            res.status(200).json({
                status: "success",
                message: "Record deleted successfully"
            });
        } catch (error) {
            next(error);
        }
    };

    bulkDeleteRecords = async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { recordIds } = req.body;
            await this.recordService.bulkDeleteRecords(recordIds);
            res.status(200).json({
                status: "success",
                message: `${recordIds.length} records deleted successfully`
            });
        } catch (error) {
            next(error);
        }
    };

    getCategorySummary = async (req: Request, res: Response, next: NextFunction) => {
        try {
            if (!req.user) return next(new AppError("Not authenticated. Please log in.", 401));
            const summary = await this.recordService.getCategorySummary(req.user.id);

            res.status(200).json({
                status: "success",
                data: summary
            });
        } catch (error) {
            next(error);
        }
    };

}