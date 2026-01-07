"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.setupRoutes = setupRoutes;
const auth_routes_1 = __importDefault(require("./auth.routes"));
const kitchen_routes_1 = __importDefault(require("./kitchen.routes"));
const dish_routes_1 = __importDefault(require("./dish.routes"));
const order_routes_1 = __importDefault(require("./order.routes"));
const address_routes_1 = __importDefault(require("./address.routes"));
const user_routes_1 = __importDefault(require("./user.routes"));
const review_routes_1 = __importDefault(require("./review.routes"));
const favorite_routes_1 = __importDefault(require("./favorite.routes"));
const notification_routes_1 = __importDefault(require("./notification.routes"));
const kitchenDashboard_routes_1 = __importDefault(require("./kitchenDashboard.routes"));
const adminAnalytics_routes_1 = __importDefault(require("./adminAnalytics.routes"));
const adminKitchen_routes_1 = __importDefault(require("./adminKitchen.routes"));
const payment_routes_1 = __importDefault(require("./payment.routes"));
const upload_routes_1 = __importDefault(require("./upload.routes"));
const email_routes_1 = __importDefault(require("./email.routes"));
const analytics_routes_1 = __importDefault(require("./analytics.routes"));
const promoCode_routes_1 = __importDefault(require("./promoCode.routes"));
function setupRoutes(app) {
    app.use('/api/auth', auth_routes_1.default);
    app.use('/api/kitchens', kitchen_routes_1.default);
    app.use('/api', dish_routes_1.default);
    app.use('/api', order_routes_1.default); // Order management routes
    app.use('/api', address_routes_1.default);
    app.use('/api', user_routes_1.default);
    app.use('/api', review_routes_1.default);
    app.use('/api', favorite_routes_1.default);
    app.use('/api', notification_routes_1.default);
    app.use('/api', kitchenDashboard_routes_1.default);
    app.use('/api', adminAnalytics_routes_1.default);
    app.use('/api/admin', adminKitchen_routes_1.default); // Admin kitchen approval routes
    app.use('/api', payment_routes_1.default);
    app.use('/api', upload_routes_1.default);
    app.use('/api', email_routes_1.default);
    app.use('/api/analytics', analytics_routes_1.default); // Kitchen analytics routes
    app.use('/api', promoCode_routes_1.default); // Promo code validation routes
}
