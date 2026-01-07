"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.zodValidate = zodValidate;
const zod_1 = require("zod");
function zodValidate(schema) {
    return (req, res, next) => {
        try {
            schema.parse(req.body);
            next();
        }
        catch (err) {
            if (err instanceof zod_1.ZodError) {
                return res.status(400).json({ message: 'Validation error', errors: err.errors });
            }
            next(err);
        }
    };
}
