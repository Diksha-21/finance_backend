import { Router } from "express";
import { RecordController } from "../controllers/recordController.js";
import { authenticate } from "../middleware/auth.js";
import { requireRole } from "../middleware/roleCheck.js";
import { validate } from "../middleware/validation.js";
import { recordSchema } from "../models/recordValidation.js";

export const recordRoutes = Router();
const recordController = new RecordController();

recordRoutes.use(authenticate);

recordRoutes.post("/", 
    requireRole(['analyst', 'admin']), 
    validate(recordSchema.create),
    recordController.createRecord
);

recordRoutes.get("/", 
    requireRole(['analyst', 'admin']),
    validate(recordSchema.list, 'query'),
    recordController.getRecords
);

recordRoutes.get("/summary/categories", 
    requireRole(['analyst', 'admin']),
    recordController.getCategorySummary
);

recordRoutes.get("/:id", 
    requireRole(['analyst', 'admin']),
    recordController.getRecordById
);

recordRoutes.patch("/:id", 
    validate(recordSchema.update),
    recordController.updateRecord
);

recordRoutes.delete("/:id",
    recordController.deleteRecord
);

recordRoutes.delete("/bulk/delete",
    requireRole(['admin']),
    validate(recordSchema.bulkDelete),
    recordController.bulkDeleteRecords
);


