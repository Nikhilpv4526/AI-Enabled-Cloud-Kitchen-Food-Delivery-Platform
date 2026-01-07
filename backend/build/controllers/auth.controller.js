"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.signup = signup;
exports.login = login;
exports.me = me;
const database_1 = require("../config/database");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const JWT_SECRET = process.env.JWT_SECRET || 'changeme';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
async function signup(req, res) {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ message: 'Missing required fields' });
    }
    try {
        const exists = await database_1.prisma.user.findUnique({
            where: { email: email }
        });
        if (exists)
            return res.status(409).json({ message: 'Email already registered' });
        const hash = await bcryptjs_1.default.hash(password, 10);
        const user = await database_1.prisma.user.create({
            data: { name, email, password: hash }
        });
        const token = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
        res.status(201).json({ token, user });
    }
    catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ message: 'Sign up failed', error: err });
    }
}
async function login(req, res) {
    const { email, password } = req.body;
    if (!email || !password)
        return res.status(400).json({ message: 'Missing email or password' });
    try {
        const user = await database_1.prisma.user.findUnique({
            where: { email: email }
        });
        if (!user)
            return res.status(401).json({ message: 'Invalid credentials' });
        const valid = await bcryptjs_1.default.compare(password, user.password);
        if (!valid)
            return res.status(401).json({ message: 'Invalid credentials' });
        const token = jsonwebtoken_1.default.sign({ userId: user.id, role: user.role }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
        res.json({ token, user });
    }
    catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ message: 'Login failed', error: err });
    }
}
async function me(req, res) {
    const userId = req.user?.userId;
    if (!userId)
        return res.status(401).json({ message: 'Unauthorized' });
    try {
        const user = await database_1.prisma.user.findUnique({
            where: { id: userId }
        });
        if (!user)
            return res.status(404).json({ message: 'User not found' });
        res.json(user);
    }
    catch (err) {
        res.status(500).json({ message: 'Could not fetch user', error: err });
    }
}
