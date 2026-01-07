"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = sendMail;
const email_service_1 = require("../services/email.service");
const zod_1 = require("zod");
const EmailSchema = zod_1.z.object({
    to: zod_1.z.string().email(),
    subject: zod_1.z.string(),
    html: zod_1.z.string(),
});
async function sendMail(req, res) {
    try {
        const { to, subject, html } = EmailSchema.parse(req.body);
        const info = await (0, email_service_1.sendEmail)(to, subject, html);
        res.json({ message: 'Email sent', info });
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Failed to send email', error: err });
    }
}
