"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addAddress = addAddress;
exports.getAddresses = getAddresses;
exports.deleteAddress = deleteAddress;
const database_1 = require("../config/database");
const zod_1 = require("zod");
const AddressSchema = zod_1.z.object({
    userId: zod_1.z.string(),
    label: zod_1.z.string(),
    street: zod_1.z.string(),
    city: zod_1.z.string(),
    state: zod_1.z.string(),
    zipCode: zod_1.z.string(),
    country: zod_1.z.string().default('USA'),
    isDefault: zod_1.z.boolean().optional(),
});
async function addAddress(req, res) {
    try {
        const data = AddressSchema.parse(req.body);
        const address = await database_1.prisma.address.create({ data });
        res.status(201).json(address);
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({ message: 'Validation error', errors: err.errors });
        }
        res.status(500).json({ message: 'Could not add address', error: err });
    }
}
async function getAddresses(req, res) {
    try {
        const userId = req.query.userId || req.user?.userId;
        if (!userId)
            return res.status(400).json({ message: 'Missing userId' });
        const addresses = await database_1.prisma.address.findMany({ where: { userId } });
        res.json(addresses);
    }
    catch (err) {
        res.status(500).json({ message: 'Could not fetch addresses', error: err });
    }
}
async function deleteAddress(req, res) {
    try {
        const { id } = req.params;
        await database_1.prisma.address.delete({ where: { id } });
        res.status(204).end();
    }
    catch (err) {
        res.status(500).json({ message: 'Could not delete address', error: err });
    }
}
