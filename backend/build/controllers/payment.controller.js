"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createPaymentIntent = createPaymentIntent;
const stripe_1 = __importDefault(require("stripe"));
const stripe = new stripe_1.default(process.env.STRIPE_SECRET_KEY || '', { apiVersion: '2023-10-16' });
async function createPaymentIntent(req, res) {
    try {
        const { amount, orderId } = req.body;
        if (!amount || !orderId) {
            return res.status(400).json({ message: 'Missing amount or orderId' });
        }
        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(amount * 100), // Stripe uses cents
            currency: 'usd',
            metadata: { orderId },
            payment_method_types: ['card'],
        });
        res.json({ client_secret: paymentIntent.client_secret });
    }
    catch (err) {
        res.status(500).json({ message: 'Could not create payment intent', error: err });
    }
}
