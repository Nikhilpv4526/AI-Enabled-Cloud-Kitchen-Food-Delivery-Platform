"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.getOrderById = getOrderById;
exports.getMyOrders = getMyOrders;
exports.getKitchenOrders = getKitchenOrders;
exports.getAllOrders = getAllOrders;
exports.updateOrderStatus = updateOrderStatus;
const database_1 = require("../config/database");
const zod_1 = require("zod");
// Validation schemas
const OrderItemSchema = zod_1.z.object({
    dishId: zod_1.z.string(),
    quantity: zod_1.z.number().min(1, 'Quantity must be at least 1'),
    specialInstructions: zod_1.z.string().optional()
});
const AddressDataSchema = zod_1.z.object({
    street: zod_1.z.string(),
    city: zod_1.z.string(),
    state: zod_1.z.string(),
    zipCode: zod_1.z.string(),
    country: zod_1.z.string()
});
const CreateOrderSchema = zod_1.z.object({
    kitchenId: zod_1.z.string(),
    addressId: zod_1.z.string(),
    addressData: AddressDataSchema.optional(), // For inline address creation
    items: zod_1.z.array(OrderItemSchema).min(1, 'Order must have at least one item'),
    paymentMethod: zod_1.z.enum(['card', 'cash', 'wallet']),
    specialInstructions: zod_1.z.string().optional(),
    promoCode: zod_1.z.string().optional()
});
const UpdateOrderStatusSchema = zod_1.z.object({
    status: zod_1.z.enum(['CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED']),
    note: zod_1.z.string().optional()
});
/**
 * Create a new order
 * Customer only
 */
async function createOrder(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const userId = req.user.userId;
        const validatedData = CreateOrderSchema.parse(req.body);
        let addressId = validatedData.addressId;
        // Handle inline address creation
        if (validatedData.addressId === 'temp' && validatedData.addressData) {
            // Create a new address for the user
            const newAddress = await database_1.prisma.address.create({
                data: {
                    userId,
                    label: 'Delivery Address',
                    street: validatedData.addressData.street,
                    city: validatedData.addressData.city,
                    state: validatedData.addressData.state,
                    zipCode: validatedData.addressData.zipCode,
                    country: validatedData.addressData.country,
                    isDefault: false
                }
            });
            addressId = newAddress.id;
        }
        else {
            // Verify existing address belongs to user
            const address = await database_1.prisma.address.findUnique({
                where: { id: validatedData.addressId }
            });
            if (!address || address.userId !== userId) {
                return res.status(404).json({ message: 'Address not found or does not belong to you' });
            }
        }
        // Verify kitchen exists and is approved
        const kitchen = await database_1.prisma.kitchen.findUnique({
            where: { id: validatedData.kitchenId }
        });
        if (!kitchen) {
            return res.status(404).json({ message: 'Kitchen not found' });
        }
        if (!kitchen.isApproved || !kitchen.isActive) {
            return res.status(400).json({ message: 'Kitchen is not available for orders' });
        }
        // Fetch all dishes and validate
        const dishIds = validatedData.items.map(item => item.dishId);
        const dishes = await database_1.prisma.dish.findMany({
            where: { id: { in: dishIds } }
        });
        if (dishes.length !== dishIds.length) {
            return res.status(404).json({ message: 'One or more dishes not found' });
        }
        // Verify all dishes are from the same kitchen
        const allFromSameKitchen = dishes.every(dish => dish.kitchenId === validatedData.kitchenId);
        if (!allFromSameKitchen) {
            return res.status(400).json({ message: 'All items must be from the same kitchen' });
        }
        // Verify all dishes are available
        const unavailableDishes = dishes.filter(dish => !dish.isAvailable);
        if (unavailableDishes.length > 0) {
            return res.status(400).json({
                message: 'Some items are not available',
                unavailableDishes: unavailableDishes.map(d => d.name)
            });
        }
        // Calculate prices
        let subtotal = 0;
        const orderItems = validatedData.items.map(item => {
            const dish = dishes.find(d => d.id === item.dishId);
            const itemTotal = dish.price * item.quantity;
            subtotal += itemTotal;
            return {
                dishId: item.dishId,
                quantity: item.quantity,
                price: dish.price,
                specialInstructions: item.specialInstructions
            };
        });
        // Check minimum order
        if (subtotal < kitchen.minimumOrder) {
            return res.status(400).json({
                message: `Minimum order amount is $${kitchen.minimumOrder}`,
                currentTotal: subtotal,
                minimumRequired: kitchen.minimumOrder
            });
        }
        // Calculate fees
        const tax = subtotal * 0.08; // 8% tax
        const deliveryFee = 5.00; // Fixed delivery fee
        const discount = 0; // TODO: Apply promo code logic
        const total = subtotal + tax + deliveryFee - discount;
        // Get user info for phone
        const user = await database_1.prisma.user.findUnique({
            where: { id: userId },
            select: { phone: true }
        });
        // Estimate delivery time (current time + kitchen delivery time)
        const deliveryTimeMinutes = parseInt(kitchen.deliveryTime.split('-')[1] || '45');
        const estimatedDeliveryTime = new Date(Date.now() + deliveryTimeMinutes * 60 * 1000);
        // Create order
        const order = await database_1.prisma.order.create({
            data: {
                userId,
                kitchenId: validatedData.kitchenId,
                addressId: addressId, // Use the addressId variable (either new or existing)
                subtotal,
                deliveryFee,
                tax,
                discount,
                total,
                status: 'PENDING',
                paymentStatus: 'PENDING',
                paymentMethod: validatedData.paymentMethod,
                customerPhone: user?.phone || '',
                estimatedDeliveryTime,
                specialInstructions: validatedData.specialInstructions,
                itemIds: [],
                statusHistoryIds: []
            }
        });
        // Create order items
        const createdItems = await Promise.all(orderItems.map(item => database_1.prisma.orderItem.create({
            data: {
                orderId: order.id,
                ...item
            }
        })));
        // Create initial status history
        const statusHistory = await database_1.prisma.orderStatusHistory.create({
            data: {
                orderId: order.id,
                status: 'PENDING',
                note: 'Order placed'
            }
        });
        // Update order with item IDs and status history IDs
        await database_1.prisma.order.update({
            where: { id: order.id },
            data: {
                itemIds: createdItems.map(item => item.id),
                statusHistoryIds: [statusHistory.id]
            }
        });
        // TODO: Send real-time notification to kitchen via Socket.io
        // TODO: Create notification record
        res.status(201).json({
            message: 'Order placed successfully',
            order: {
                ...order,
                items: createdItems
            }
        });
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                message: 'Validation error',
                errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
            });
        }
        console.error('Create order error:', err);
        res.status(500).json({ message: 'Could not create order', error: err });
    }
}
/**
 * Get order by ID
 * Owner, kitchen, or admin only
 */
async function getOrderById(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { id } = req.params;
        const userId = req.user.userId;
        const userRole = req.user.role;
        const order = await database_1.prisma.order.findUnique({
            where: { id }
        });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        // Authorization check
        const isOwner = order.userId === userId;
        const isKitchenOwner = userRole === 'KITCHEN' && await checkKitchenOwnership(userId, order.kitchenId);
        const isAdmin = userRole === 'ADMIN';
        if (!isOwner && !isKitchenOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to view this order' });
        }
        // Fetch order items with dish details
        const items = await Promise.all(order.itemIds.map(async (itemId) => {
            const item = await database_1.prisma.orderItem.findUnique({ where: { id: itemId } });
            if (!item)
                return null;
            const dish = await database_1.prisma.dish.findUnique({ where: { id: item.dishId } });
            return { ...item, dish };
        }));
        // Fetch status history
        const statusHistory = await Promise.all(order.statusHistoryIds.map(historyId => database_1.prisma.orderStatusHistory.findUnique({ where: { id: historyId } })));
        // Fetch kitchen and address details
        const kitchen = await database_1.prisma.kitchen.findUnique({ where: { id: order.kitchenId } });
        const address = await database_1.prisma.address.findUnique({ where: { id: order.addressId } });
        res.json({
            ...order,
            items: items.filter(item => item !== null),
            statusHistory: statusHistory.filter(h => h !== null),
            kitchen,
            address
        });
    }
    catch (err) {
        console.error('Get order error:', err);
        res.status(500).json({ message: 'Could not fetch order', error: err });
    }
}
/**
 * Get customer's order history
 */
async function getMyOrders(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const userId = req.user.userId;
        const orders = await database_1.prisma.order.findMany({
            where: { userId },
            orderBy: { createdAt: 'desc' }
        });
        // Fetch kitchen, items, and address details for each order
        const ordersWithDetails = await Promise.all(orders.map(async (order) => {
            const kitchen = await database_1.prisma.kitchen.findUnique({
                where: { id: order.kitchenId },
                select: { id: true, name: true, image: true, cuisine: true }
            });
            // Fetch order items
            const orderItems = await database_1.prisma.orderItem.findMany({
                where: { orderId: order.id }
            });
            // Fetch dish details for each item
            const itemsWithDish = await Promise.all(orderItems.map(async (item) => {
                const dish = await database_1.prisma.dish.findUnique({
                    where: { id: item.dishId },
                    select: { id: true, name: true, image: true, price: true }
                });
                return { ...item, dish };
            }));
            // Fetch address
            const address = await database_1.prisma.address.findUnique({
                where: { id: order.addressId }
            });
            return { ...order, kitchen, items: itemsWithDish, address };
        }));
        res.json({
            count: ordersWithDetails.length,
            orders: ordersWithDetails
        });
    }
    catch (err) {
        console.error('Get my orders error:', err);
        res.status(500).json({ message: 'Could not fetch orders', error: err });
    }
}
/**
 * Get kitchen's orders
 * Kitchen owner only
 */
async function getKitchenOrders(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const userId = req.user.userId;
        const { status } = req.query;
        // Get kitchen owned by user
        const kitchen = await database_1.prisma.kitchen.findUnique({
            where: { ownerId: userId }
        });
        if (!kitchen) {
            return res.status(404).json({ message: 'No kitchen found for this user' });
        }
        // Build filter
        const filter = { kitchenId: kitchen.id };
        if (status) {
            filter.status = String(status).toUpperCase();
        }
        const orders = await database_1.prisma.order.findMany({
            where: filter,
            orderBy: { createdAt: 'desc' }
        });
        // Fetch customer details for each order
        const ordersWithCustomer = await Promise.all(orders.map(async (order) => {
            const customer = await database_1.prisma.user.findUnique({
                where: { id: order.userId },
                select: { id: true, name: true, email: true, phone: true }
            });
            const address = await database_1.prisma.address.findUnique({
                where: { id: order.addressId }
            });
            // Fetch order items and populate dish details
            const orderItems = await database_1.prisma.orderItem.findMany({
                where: { id: { in: order.itemIds } }
            });
            const itemsWithDishes = await Promise.all(orderItems.map(async (item) => {
                const dish = await database_1.prisma.dish.findUnique({
                    where: { id: item.dishId },
                    select: { id: true, name: true, price: true, image: true, category: true }
                });
                return {
                    quantity: item.quantity,
                    price: item.price,
                    dish
                };
            }));
            return { ...order, customer, address, items: itemsWithDishes };
        }));
        res.json({
            count: ordersWithCustomer.length,
            orders: ordersWithCustomer
        });
    }
    catch (err) {
        console.error('Get kitchen orders error:', err);
        res.status(500).json({ message: 'Could not fetch kitchen orders', error: err });
    }
}
/**
 * Get all orders (Admin only)
 */
async function getAllOrders(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const userRole = req.user.role;
        // Only admins can access all orders
        if (userRole !== 'ADMIN') {
            return res.status(403).json({ message: 'Admin access required' });
        }
        const { status } = req.query;
        // Build filter
        const filter = {};
        if (status) {
            filter.status = String(status).toUpperCase();
        }
        const orders = await database_1.prisma.order.findMany({
            where: filter,
            orderBy: { createdAt: 'desc' }
        });
        // Fetch customer and kitchen details for each order
        const ordersWithDetails = await Promise.all(orders.map(async (order) => {
            const customer = await database_1.prisma.user.findUnique({
                where: { id: order.userId },
                select: { id: true, name: true, email: true, phone: true }
            });
            const kitchen = await database_1.prisma.kitchen.findUnique({
                where: { id: order.kitchenId },
                select: { id: true, name: true, cuisine: true, image: true }
            });
            const address = await database_1.prisma.address.findUnique({
                where: { id: order.addressId }
            });
            return { ...order, customer, kitchen, address };
        }));
        res.json({
            count: ordersWithDetails.length,
            orders: ordersWithDetails
        });
    }
    catch (err) {
        console.error('Get all orders error:', err);
        res.status(500).json({ message: 'Could not fetch orders', error: err });
    }
}
/**
 * Update order status
 * Kitchen owner or admin only
 */
async function updateOrderStatus(req, res) {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { id } = req.params;
        const userId = req.user.userId;
        const userRole = req.user.role;
        const validatedData = UpdateOrderStatusSchema.parse(req.body);
        // Get order
        const order = await database_1.prisma.order.findUnique({
            where: { id }
        });
        if (!order) {
            return res.status(404).json({ message: 'Order not found' });
        }
        // Authorization check
        const isKitchenOwner = await checkKitchenOwnership(userId, order.kitchenId);
        const isAdmin = userRole === 'ADMIN';
        if (!isKitchenOwner && !isAdmin) {
            return res.status(403).json({ message: 'Not authorized to update this order' });
        }
        // Validate status transition
        const validTransitions = {
            'PENDING': ['CONFIRMED', 'CANCELLED'],
            'CONFIRMED': ['PREPARING', 'CANCELLED'],
            'PREPARING': ['READY', 'CANCELLED'],
            'READY': ['OUT_FOR_DELIVERY'],
            'OUT_FOR_DELIVERY': ['DELIVERED'],
            'DELIVERED': [],
            'CANCELLED': []
        };
        const allowedStatuses = validTransitions[order.status] || [];
        if (!allowedStatuses.includes(validatedData.status)) {
            return res.status(400).json({
                message: `Cannot transition from ${order.status} to ${validatedData.status}`,
                currentStatus: order.status,
                allowedTransitions: allowedStatuses
            });
        }
        // Update order status
        const updatedOrder = await database_1.prisma.order.update({
            where: { id },
            data: {
                status: validatedData.status,
                actualDeliveryTime: validatedData.status === 'DELIVERED' ? new Date() : order.actualDeliveryTime
            }
        });
        // Create status history entry
        const statusHistory = await database_1.prisma.orderStatusHistory.create({
            data: {
                orderId: id,
                status: validatedData.status,
                note: validatedData.note || `Status changed to ${validatedData.status}`
            }
        });
        // Update order with new status history ID
        await database_1.prisma.order.update({
            where: { id },
            data: {
                statusHistoryIds: [...order.statusHistoryIds, statusHistory.id]
            }
        });
        // TODO: Send real-time notification via Socket.io
        // TODO: Create notification record for customer
        res.json({
            message: 'Order status updated successfully',
            order: updatedOrder
        });
    }
    catch (err) {
        if (err instanceof zod_1.z.ZodError) {
            return res.status(400).json({
                message: 'Validation error',
                errors: err.errors.map(e => ({ field: e.path.join('.'), message: e.message }))
            });
        }
        console.error('Update order status error:', err);
        res.status(500).json({ message: 'Could not update order status', error: err });
    }
}
// Helper function to check kitchen ownership
async function checkKitchenOwnership(userId, kitchenId) {
    const kitchen = await database_1.prisma.kitchen.findUnique({
        where: { id: kitchenId }
    });
    return kitchen?.ownerId === userId;
}
